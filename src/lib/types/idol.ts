export interface Idol {
	id: string;
	name: string;
	group_name: string;
	mbti: string;
	zodiac: string;
	color: string;
	color_rgb: string;
	youtube_mv_id: string | null;
	image_url: string | null;
	keywords: string[];
	is_featured: boolean;
	gender: 'male' | 'female' | null;
}
