interface PremiumProfile {
	is_premium: boolean;
	premium_until: string | null;
}

export function checkIsPremium(profile: PremiumProfile | null | undefined): boolean {
	if (!profile?.is_premium) return false;
	if (!profile.premium_until) return true;
	return new Date(profile.premium_until) > new Date();
}
