export interface Idol {
	id: string;
	name: string;
	group_name: string | null;
	mbti: string | null;
	zodiac: string | null;
	color: string;
	color_rgb: string;
	youtube_mv_id: string | null;
	image_url: string | null;
	keywords: string[] | null;
	is_featured: boolean;
	created_at: string;
}

export interface Profile {
	id: string;
	name: string | null;
	mbti: string | null;
	zodiac: string | null;
	birth_date: string | null;
	is_premium: boolean;
	premium_until: string | null;
	created_at: string;
	updated_at: string;
}

export interface Test {
	id: string;
	user_id: string | null;
	idol_id: string;
	user_name: string | null;
	user_mbti: string | null;
	user_birth_date: string | null;
	score: number | null;
	result_data: {
		freeInsights?: string[];
		premiumData?: {
			howIdolSeesYou: string;
			dangerousSide: string;
			bestMatchInGroup: string;
			idolMessage: string;
		};
	} | null;
	card_url: string | null;
	is_public: boolean;
	created_at: string;
}

export interface Payment {
	id: string;
	user_id: string | null;
	lemon_squeezy_id: string | null;
	order_id: string | null;
	status: string;
	amount: number | null;
	currency: string;
	created_at: string;
}
