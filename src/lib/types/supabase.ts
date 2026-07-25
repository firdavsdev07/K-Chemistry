// Supabase v2 requires this exact schema format (as produced by `supabase gen types typescript`)
// Inline types are used to avoid import-chain inference issues with complex generics.
export type Database = {
	public: {
		Tables: {
			idols: {
				Row: {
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
					gender: 'male' | 'female' | null;
					created_at: string;
				};
				Insert: {
					id?: string;
					name: string;
					group_name?: string | null;
					mbti?: string | null;
					zodiac?: string | null;
					color?: string;
					color_rgb?: string;
					youtube_mv_id?: string | null;
					image_url?: string | null;
					keywords?: string[] | null;
					is_featured?: boolean;
					gender?: 'male' | 'female' | null;
					created_at?: string;
				};
				Update: {
					id?: string;
					name?: string;
					group_name?: string | null;
					mbti?: string | null;
					zodiac?: string | null;
					color?: string;
					color_rgb?: string;
					youtube_mv_id?: string | null;
					image_url?: string | null;
					keywords?: string[] | null;
					gender?: 'male' | 'female' | null;
					is_featured?: boolean;
					created_at?: string;
				};
				Relationships: [];
			};
			profiles: {
				Row: {
					id: string;
					name: string | null;
					mbti: string | null;
					zodiac: string | null;
					birth_date: string | null;
					is_premium: boolean;
					premium_until: string | null;
					photo_url: string | null;
					ai_credits: number;
					plan_tier: string;
					created_at: string;
					updated_at: string;
				};
				Insert: {
					id: string;
					name?: string | null;
					mbti?: string | null;
					zodiac?: string | null;
					birth_date?: string | null;
					is_premium?: boolean;
					premium_until?: string | null;
					photo_url?: string | null;
					ai_credits?: number;
					plan_tier?: string;
					created_at?: string;
					updated_at?: string;
				};
				Update: {
					id?: string;
					name?: string | null;
					mbti?: string | null;
					zodiac?: string | null;
					birth_date?: string | null;
					is_premium?: boolean;
					premium_until?: string | null;
					photo_url?: string | null;
					ai_credits?: number;
					plan_tier?: string;
					created_at?: string;
					updated_at?: string;
				};
				Relationships: [];
			};
			tests: {
				Row: {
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
				};
				Insert: {
					id?: string;
					user_id?: string | null;
					idol_id: string;
					user_name?: string | null;
					user_mbti?: string | null;
					user_birth_date?: string | null;
					score?: number | null;
					result_data?: unknown | null;
					card_url?: string | null;
					is_public?: boolean;
					created_at?: string;
				};
				Update: {
					id?: string;
					user_id?: string | null;
					idol_id?: string;
					user_name?: string | null;
					user_mbti?: string | null;
					user_birth_date?: string | null;
					score?: number | null;
					result_data?: unknown | null;
					card_url?: string | null;
					is_public?: boolean;
					created_at?: string;
				};
				Relationships: [];
			};
			payments: {
				Row: {
					id: string;
					user_id: string | null;
					lemon_squeezy_id: string | null;
					order_id: string | null;
					status: string;
					amount: number | null;
					currency: string;
					created_at: string;
				};
				Insert: {
					id?: string;
					user_id?: string | null;
					lemon_squeezy_id?: string | null;
					order_id?: string | null;
					status: string;
					amount?: number | null;
					currency?: string;
					created_at?: string;
				};
				Update: {
					id?: string;
					user_id?: string | null;
					lemon_squeezy_id?: string | null;
					order_id?: string | null;
					status?: string;
					amount?: number | null;
					currency?: string;
					created_at?: string;
				};
				Relationships: [];
			};
			app_config: {
				Row: {
					key: string;
					value: any;
					updated_at: string;
				};
				Insert: {
					key: string;
					value: any;
					updated_at?: string;
				};
				Update: {
					key?: string;
					value?: any;
					updated_at?: string;
				};
				Relationships: [];
			};
		};
		Views: { [_ in never]: never };
		Functions: { [_ in never]: never };
		Enums: { [_ in never]: never };
		CompositeTypes: { [_ in never]: never };
	};
};
