import { redirect, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { env } from '$env/dynamic/private';
import { invalidateCache } from '$lib/server/cache';
import {
	ADMIN_COOKIE,
	ADMIN_COOKIE_OPTIONS,
	createAdminToken,
	verifyAdminToken
} from '$lib/server/admin-session';
import { enforceRateLimit, LIMITS } from '$lib/server/rate-limit';
import { alertError, sendTelegram } from '$lib/server/telegram';

export const load: PageServerLoad = async ({ cookies }) => {
	const isAuthenticated = verifyAdminToken(cookies.get(ADMIN_COOKIE));

	if (!isAuthenticated) {
		return { isAuthenticated: false, config: null, users: [], payments: [] };
	}

	const db = getSupabaseAdmin();

	let configRows: any = null;
	let authUsersData: any = null;
	let profilesData: any = null;
	let paymentsData: any = null;

	try {
		const [configRes, authRes, profilesRes, paymentsRes] = await Promise.all([
			db.from('app_config').select('*'),
			db.auth.admin.listUsers(),
			db.from('profiles').select('*'),
			db.from('payments').select('*, profiles(name)').order('created_at', { ascending: false })
		]);
		configRows = configRes.data;
		authUsersData = authRes.data;
		profilesData = profilesRes.data;
		paymentsData = paymentsRes.data;
	} catch (e) {
		console.error('Failed to load admin data:', e);
	}

	// Process Config
	const config: Record<string, any> = {};
	if (configRows) {
		for (const row of configRows) {
			config[row.key] = row.value;
		}
	}

	// Process Users
	let users: any[] = [];
	if (profilesData) {
		users = profilesData.map((profile: any) => {
			const authUser = authUsersData?.users?.find((u: any) => u.id === profile.id);
			return {
				id: profile.id,
				name: profile.name || 'No Name',
				email: authUser?.email || 'No Email',
				is_premium: profile.is_premium ?? false,
				ai_credits: profile.ai_credits ?? 0,
				plan_tier: profile.plan_tier || 'free',
				created_at: profile.created_at
			};
		});
	}

	// Process Payments
	let payments: any[] = [];
	if (paymentsData) {
		payments = paymentsData.map((p: any) => ({
			id: p.id,
			user_name: (p.profiles as any)?.name || 'Unknown User',
			order_id: p.order_id,
			paddle_transaction_id: p.paddle_transaction_id,
			paddle_subscription_id: p.paddle_subscription_id,
			lemon_squeezy_id: p.lemon_squeezy_id,
			status: p.status,
			amount: p.amount,
			currency: p.currency,
			created_at: p.created_at
		}));
	}

	// Default discounts structure with max_uses and uses_count
	const activeDiscount = config.active_discount ?? {
		cosmic: { code: 'COSMIC20', percentage: 20, expires_at: '', max_uses: null, uses_count: 0, enabled: false },
		supernova: { code: 'SUPER30', percentage: 30, expires_at: '', max_uses: null, uses_count: 0, enabled: false },
		galaxy: { code: 'GALAXY50', percentage: 50, expires_at: '', max_uses: null, uses_count: 0, enabled: false }
	};

	const discounts = {
		cosmic: {
			code: activeDiscount.cosmic?.code ?? 'COSMIC20',
			percentage: activeDiscount.cosmic?.percentage ?? 20,
			expires_at: activeDiscount.cosmic?.expires_at ?? '',
			max_uses: activeDiscount.cosmic?.max_uses ?? null,
			uses_count: activeDiscount.cosmic?.uses_count ?? 0,
			enabled: activeDiscount.cosmic?.enabled ?? false
		},
		supernova: {
			code: activeDiscount.supernova?.code ?? 'SUPER30',
			percentage: activeDiscount.supernova?.percentage ?? 30,
			expires_at: activeDiscount.supernova?.expires_at ?? '',
			max_uses: activeDiscount.supernova?.max_uses ?? null,
			uses_count: activeDiscount.supernova?.uses_count ?? 0,
			enabled: activeDiscount.supernova?.enabled ?? false
		},
		galaxy: {
			code: activeDiscount.galaxy?.code ?? 'GALAXY50',
			percentage: activeDiscount.galaxy?.percentage ?? 50,
			expires_at: activeDiscount.galaxy?.expires_at ?? '',
			max_uses: activeDiscount.galaxy?.max_uses ?? null,
			uses_count: activeDiscount.galaxy?.uses_count ?? 0,
			enabled: activeDiscount.galaxy?.enabled ?? false
		}
	};

	// Clean direct credits loading from database without manual dividing conversions on load
	const pricingTiers = config.pricing_tiers ?? [
		{ id: 'cosmic', name: 'Cosmic Pass', price: 3.99, credits: 250, badge: 'Popular' },
		{ id: 'supernova', name: 'Pro Fan Pass', price: 7.99, credits: 750, badge: 'Best Value' },
		{ id: 'galaxy', name: 'VIP Galaxy Pass', price: 14.99, credits: 2000, badge: 'VIP' }
	];

	return {
		isAuthenticated: true,
		config: {
			ai_generation_enabled: config.ai_generation_enabled ?? true,
			pricing_tiers: pricingTiers,
			active_discount: discounts
		},
		users,
		payments
	};
};

export const actions: Actions = {
	login: async ({ request, cookies, getClientAddress }) => {
		// Brute-force himoyasi — avval login urinishlari umuman cheklanmagandi.
		await enforceRateLimit(`admin-login:ip:${getClientAddress()}`, LIMITS.adminLogin);

		const data = await request.formData();
		const username = data.get('username');
		const password = data.get('password');

		// Dinamik env — sozlanmagan bo'lsa build sinmaydi, quyidagi tekshiruv ishlaydi.
		const { ADMIN_USERNAME, ADMIN_PASSWORD } = env;
		if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
			await alertError('admin-login', new Error('ADMIN_USERNAME/ADMIN_PASSWORD sozlanmagan'));
			return fail(500, { error: 'Admin panel is not configured' });
		}

		if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
			cookies.set(ADMIN_COOKIE, createAdminToken(), ADMIN_COOKIE_OPTIONS);
			await sendTelegram(`🔐 Admin panelga kirildi (IP: ${getClientAddress()})`);
			return { success: true };
		}

		console.warn(`[admin] muvaffaqiyatsiz login urinishi, IP: ${getClientAddress()}`);
		return fail(400, { error: 'Incorrect credentials' });
	},

	logout: async ({ cookies }) => {
		cookies.delete(ADMIN_COOKIE, { path: ADMIN_COOKIE_OPTIONS.path });
		throw redirect(303, '/admin');
	},

	updateSettings: async ({ request, cookies }) => {
		if (!verifyAdminToken(cookies.get(ADMIN_COOKIE))) {
			return fail(403, { error: 'Unauthorized' });
		}

		const data = await request.formData();
		const aiEnabled = data.get('ai_generation_enabled') === 'true';
		
		// Pricing Tiers
		const cosmicPrice = parseFloat(data.get('cosmic_price') as string || '3.99');
		const cosmicCredits = parseInt(data.get('cosmic_credits') as string || '250');
		const supernovaPrice = parseFloat(data.get('supernova_price') as string || '7.99');
		const supernovaCredits = parseInt(data.get('supernova_credits') as string || '750');
		const galaxyPrice = parseFloat(data.get('galaxy_price') as string || '14.99');
		const galaxyCredits = parseInt(data.get('galaxy_credits') as string || '2000');

		const pricingTiers = [
			{ id: 'cosmic', name: 'Cosmic Pass', price: cosmicPrice, credits: cosmicCredits, badge: 'Popular' },
			{ id: 'supernova', name: 'Pro Fan Pass', price: supernovaPrice, credits: supernovaCredits, badge: 'Best Value' },
			{ id: 'galaxy', name: 'VIP Galaxy Pass', price: galaxyPrice, credits: galaxyCredits, badge: 'VIP' }
		];

		// Individual Discounts config retrieval
		const cosmicDiscountCode = data.get('cosmic_discount_code') as string || '';
		const cosmicDiscountPercentage = parseInt(data.get('cosmic_discount_percentage') as string || '0');
		const cosmicDiscountExpires = data.get('cosmic_discount_expires') as string || '';
		const cosmicMaxUsesVal = data.get('cosmic_discount_max_uses') as string;
		const cosmicMaxUses = cosmicMaxUsesVal ? parseInt(cosmicMaxUsesVal) : null;
		const cosmicDiscountEnabled = data.get('cosmic_discount_enabled') === 'true';

		const supernovaDiscountCode = data.get('supernova_discount_code') as string || '';
		const supernovaDiscountPercentage = parseInt(data.get('supernova_discount_percentage') as string || '0');
		const supernovaDiscountExpires = data.get('supernova_discount_expires') as string || '';
		const supernovaMaxUsesVal = data.get('supernova_discount_max_uses') as string;
		const supernovaMaxUses = supernovaMaxUsesVal ? parseInt(supernovaMaxUsesVal) : null;
		const supernovaDiscountEnabled = data.get('supernova_discount_enabled') === 'true';

		const galaxyDiscountCode = data.get('galaxy_discount_code') as string || '';
		const galaxyDiscountPercentage = parseInt(data.get('galaxy_discount_percentage') as string || '0');
		const galaxyDiscountExpires = data.get('galaxy_discount_expires') as string || '';
		const galaxyMaxUsesVal = data.get('galaxy_discount_max_uses') as string;
		const galaxyMaxUses = galaxyMaxUsesVal ? parseInt(galaxyMaxUsesVal) : null;
		const galaxyDiscountEnabled = data.get('galaxy_discount_enabled') === 'true';

		// Load existing uses_count to avoid resetting it
		const db = getSupabaseAdmin();
		const { data: existingConfig } = await db.from('app_config').select('*').eq('key', 'active_discount').single();
		const oldDiscount = existingConfig?.value ?? {};

		const activeDiscount = {
			cosmic: {
				code: cosmicDiscountCode,
				percentage: cosmicDiscountPercentage,
				expires_at: cosmicDiscountExpires,
				max_uses: cosmicMaxUses,
				uses_count: oldDiscount.cosmic?.uses_count ?? 0,
				enabled: cosmicDiscountEnabled
			},
			supernova: {
				code: supernovaDiscountCode,
				percentage: supernovaDiscountPercentage,
				expires_at: supernovaDiscountExpires,
				max_uses: supernovaMaxUses,
				uses_count: oldDiscount.supernova?.uses_count ?? 0,
				enabled: supernovaDiscountEnabled
			},
			galaxy: {
				code: galaxyDiscountCode,
				percentage: galaxyDiscountPercentage,
				expires_at: galaxyDiscountExpires,
				max_uses: galaxyMaxUses,
				uses_count: oldDiscount.galaxy?.uses_count ?? 0,
				enabled: galaxyDiscountEnabled
			}
		};

		await Promise.all([
			db.from('app_config').upsert({ key: 'ai_generation_enabled', value: aiEnabled }),
			db.from('app_config').upsert({ key: 'pricing_tiers', value: pricingTiers }),
			db.from('app_config').upsert({ key: 'active_discount', value: activeDiscount })
		]);

		// Invalidate cached config so homepage/pricing pick up changes immediately
		invalidateCache('app-config');

		return { success: true };
	},

	giftCredits: async ({ request, cookies }) => {
		if (!verifyAdminToken(cookies.get(ADMIN_COOKIE))) {
			return fail(403, { error: 'Unauthorized' });
		}

		const data = await request.formData();
		const userEmail = (data.get('email') as string || '').toLowerCase().trim();
		const amount = parseInt(data.get('amount') as string || '0');

		if (!userEmail) return fail(400, { error: 'Email is required' });
		if (amount <= 0) return fail(400, { error: 'Amount must be greater than 0' });

		const db = getSupabaseAdmin();

		// Find user by email in auth.users
		const { data: usersData, error: usersErr } = await db.auth.admin.listUsers();
		if (usersErr || !usersData?.users) {
			return fail(500, { error: 'Failed to list auth users' });
		}

		const targetUser = usersData.users.find((u) => u.email?.toLowerCase() === userEmail);
		if (!targetUser) {
			return fail(404, { error: 'User not found for this email' });
		}

		// Fetch current profile credits
		const { data: profile, error: profileErr } = await db
			.from('profiles')
			.select('id, ai_credits')
			.eq('id', targetUser.id)
			.single();

		if (profileErr || !profile) {
			return fail(404, { error: 'User profile not found for this email' });
		}

		const newCredits = (profile.ai_credits ?? 0) + amount;

		const { error: updateErr } = await db
			.from('profiles')
			.update({ ai_credits: newCredits })
			.eq('id', profile.id);

		if (updateErr) {
			return fail(500, { error: 'Failed to update credits' });
		}

		return { success: true, giftedTo: userEmail, newBalance: newCredits };
	}
};
