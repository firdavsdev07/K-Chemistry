import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { runCompatibilityPipeline } from '$lib/server/ai/pipeline';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { enforceRateLimit, rateLimitKey, LIMITS } from '$lib/server/rate-limit';
import { alertError } from '$lib/server/telegram';

export const POST: RequestHandler = async ({ request, locals, getClientAddress }) => {
	const user = locals.user;

	// Hisoblagich endi DB'da (010) — avval in-memory Map edi va serverless'da
	// har cold-start'da nolga tushib, limitni amalda cheksiz qilib qo'yardi.
	await enforceRateLimit(
		rateLimitKey('ai', user?.id, getClientAddress()),
		user ? LIMITS.aiUser : LIMITS.aiAnon
	);

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON body');
	}

	const {
		idolId,
		userName,
		userMbti,
		userBirthYear,
		userBirthMonth,
		userBirthDay,
		userHobbies,
		userDislikes,
		userFavColors,
		userFavAnimals,
		userVibeDescription
	} = body as {
		idolId: string;
		userName: string;
		userMbti?: string;
		userBirthYear: string;
		userBirthMonth: string;
		userBirthDay: string;
		userHobbies: string[];
		userDislikes: string[];
		userFavColors: string[];
		userFavAnimals: string[];
		userVibeDescription: string;
	};

	if (!idolId || !userName) {
		throw error(400, 'Missing required fields');
	}

	const db = getSupabaseAdmin();

	const { data: idol, error: idolError } = await db
		.from('idols')
		.select('name, group_name, mbti, zodiac, keywords')
		.eq('id', idolId)
		.single();

	if (idolError || !idol) {
		throw error(404, 'Idol not found');
	}

	let result;
	try {
		result = await runCompatibilityPipeline({
			userName,
			userMbti: userMbti || 'Unknown',
			userBirthYear: userBirthYear || 'Unknown',
			userBirthMonth: userBirthMonth || 'Unknown',
			userBirthDay: userBirthDay || 'Unknown',
			userHobbies: userHobbies || [],
			userDislikes: userDislikes || [],
			userFavColors: userFavColors || [],
			userFavAnimals: userFavAnimals || [],
			userVibeDescription: userVibeDescription || '',
			idolName: idol.name,
			idolGroup: idol.group_name || '',
			idolMBTI: idol.mbti || 'Unknown',
			idolZodiac: idol.zodiac || 'Unknown',
			idolKeywords: idol.keywords || []
		});
	} catch (e) {
		// Matnli AI butunlay javob bermasa foydalanuvchi aniq xabar oladi, biz esa
		// Telegram orqali darhol bilamiz (avval xato jimgina 500 bo'lardi).
		await alertError('api/ai', e, { idolId, userId: user?.id ?? 'anon' });
		throw error(503, 'The stars are busy right now. Please try again in a moment.');
	}

	const userBirthDate = userBirthYear && userBirthMonth && userBirthDay ? `${userBirthYear}-${userBirthMonth}-${userBirthDay}` : null;

	const { data: test, error: testError } = await db
		.from('tests')
		.insert({
			idol_id: idolId,
			user_id: user?.id ?? null,
			user_name: userName,
			user_mbti: userMbti || null,
			user_birth_date: userBirthDate,
			score: result.score,
			result_data: {
				freeInsights: result.freeInsights,
				premiumData: result.premiumData,
				userInputData: {
					hobbies: userHobbies,
					dislikes: userDislikes,
					favColors: userFavColors,
					favAnimals: userFavAnimals,
					vibeDescription: userVibeDescription
				}
			}
		})
		.select('id')
		.single();

	if (testError || !test) {
		throw error(500, 'Failed to save test result');
	}

	return json({
		id: test.id,
		score: result.score,
		freeInsights: result.freeInsights
	});
};
