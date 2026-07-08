import dns from 'node:dns';
import { createServerClient } from '@supabase/ssr';
import { sequence } from '@sveltejs/kit/hooks';
import type { Handle } from '@sveltejs/kit';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';
import type { Database } from '$lib/types/supabase';

// Ba'zi tarmoqlarda IPv6 manzil bor-u, lekin haqiqatda ishlamaydi ("blackholed") —
// Node'ning standart fetch/DNS tartibi avval IPv6'ni sinab ko'radi va javob
// kelmagunicha kutadi, keyingina IPv4'ga o'tadi. Natijada tashqi API chaqiruvlari
// (Supabase, Replicate, Gemini, Pollinations) sekin ishlaydi yoki
// "TypeError: fetch failed" / "AggregateError [ETIMEDOUT]" bilan butunlay
// muvaffaqiyatsiz tugaydi. IPv4'ni ustuvor qilish bu kutishni oldini oladi.
dns.setDefaultResultOrder('ipv4first');

const supabaseHandle: Handle = async ({ event, resolve }) => {
	if (!PUBLIC_SUPABASE_URL || !PUBLIC_SUPABASE_ANON_KEY) {
		// No Supabase credentials — provide a stub so routes don't crash
		event.locals.supabase = null as unknown as App.Locals['supabase'];
		event.locals.safeGetSession = async () => ({ session: null, user: null });
		event.locals.session = null;
		event.locals.user = null;
		return resolve(event);
	}

	const supabase = createServerClient<Database>(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
		cookies: {
			getAll: () => event.cookies.getAll(),
			setAll: (cookies) => {
				cookies.forEach(({ name, value, options }) => {
					event.cookies.set(name, value, { ...options, path: '/' });
				});
			}
		}
	});
	event.locals.supabase = supabase;

	event.locals.safeGetSession = async () => {
		const {
			data: { session }
		} = await supabase.auth.getSession();

		if (!session) return { session: null, user: null };

		const {
			data: { user },
			error
		} = await supabase.auth.getUser();

		// getUser() network xatosi bo'lsa — session mavjud bo'lgani uchun session.user ga fallback
		if (error) return { session, user: session.user };
		if (!user) return { session: null, user: null };

		// session.user proxy-getter'iga tegmaslik uchun sessionni qo'lda quramiz —
		// aks holda serialize paytida supabase-js "could be insecure" warning chiqaradi
		// (user allaqachon getUser() bilan tasdiqlangan)
		const safeSession = {
			access_token: session.access_token,
			refresh_token: session.refresh_token,
			expires_in: session.expires_in,
			expires_at: session.expires_at,
			token_type: session.token_type,
			user
		};

		return { session: safeSession, user };
	};

	return resolve(event, {
		filterSerializedResponseHeaders: (name) =>
			name === 'content-range' || name === 'x-supabase-api-version'
	});
};

const authHandle: Handle = async ({ event, resolve }) => {
	const { session, user } = await event.locals.safeGetSession();
	event.locals.session = session;
	event.locals.user = user;
	return resolve(event);
};

export const handle = sequence(supabaseHandle, authHandle);
