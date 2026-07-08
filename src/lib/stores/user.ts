import { writable } from 'svelte/store';
import type { User, Session } from '@supabase/supabase-js';

interface UserStore {
	user: User | null;
	session: Session | null;
	isPremium: boolean;
	loading: boolean;
}

export const userStore = writable<UserStore>({
	user: null,
	session: null,
	isPremium: false,
	loading: true
});
