import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { runCompatibilityPipeline } from '$lib/server/ai/pipeline';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { checkRateLimit } from '$lib/server/rate-limit';

export const POST: RequestHandler = async ({ request, locals, getClientAddress }) => {
	const user = locals.user;
	const key = user ? `user:${user.id}` : `ip:${getClientAddress()}`;
	const { allowed, retryAfterMs } = checkRateLimit(key, !!user);

	if (!allowed) {
		const minutes = Math.ceil(retryAfterMs / 60000);
		throw error(429, `Too many requests. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`);
	}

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

	const result = await runCompatibilityPipeline({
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
