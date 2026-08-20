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
					/** 011 migration — MV linki faqat qo'lda tasdiqlangandan keyin ko'rsatiladi */
					mv_verified: boolean;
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
					mv_verified?: boolean;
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
					mv_verified?: boolean;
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
					paddle_transaction_id: string | null;
					paddle_subscription_id: string | null;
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
					paddle_transaction_id?: string | null;
					paddle_subscription_id?: string | null;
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
					paddle_transaction_id?: string | null;
					paddle_subscription_id?: string | null;
					order_id?: string | null;
					status?: string;
					amount?: number | null;
					currency?: string;
					created_at?: string;
				};
				Relationships: [];
			};
			showcase_cards: {
				Row: {
					id: string;
					user_id: string;
					card_path: string;
					display_name: string | null;
					idol_name: string | null;
					score: number | null;
					created_at: string;
				};
				Insert: {
					id?: string;
					user_id: string;
					card_path: string;
					display_name?: string | null;
					idol_name?: string | null;
					score?: number | null;
					created_at?: string;
				};
				Update: {
					id?: string;
					display_name?: string | null;
					idol_name?: string | null;
					score?: number | null;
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
		Functions: {
			/** 009 — atomik kredit yechish. Kredit yetmasa null qaytaradi. */
			consume_ai_credits: {
				Args: { p_user_id: string; p_amount: number };
				Returns: number | null;
			};
			/** 009 — generatsiya muvaffaqiyatsiz bo'lganda kreditni qaytarish */
			refund_ai_credits: {
				Args: { p_user_id: string; p_amount: number };
				Returns: number | null;
			};
			/** 012 — refund bo'lganda berilgan kreditni qaytarib olish (nolda to'xtaydi) */
			revoke_ai_credits: {
				Args: { p_user_id: string; p_amount: number };
				Returns: number | null;
			};
			/** 009 — webhook uchun: kredit qo'shish + tarif/premium belgilash */
			grant_ai_credits: {
				Args: {
					p_user_id: string;
					p_amount: number;
					p_tier: string | null;
					p_premium_until: string | null;
				};
				Returns: number | null;
			};
			/** 017 — oylik obuna: kreditni qo'shmaydi, tarif miqdoriga tenglashtiradi */
			reset_ai_credits: {
				Args: {
					p_user_id: string;
					p_amount: number;
					p_tier: string | null;
					p_premium_until: string | null;
				};
				Returns: number | null;
			};
			/** 018 — Paddle webhook (service-layer chaqiruv tartibi): transaction'ni atomik yozadi + fulfil bo'lsa kreditni tenglashtiradi */
			fulfill_paddle_transaction: {
				Args: {
					p_user_id: string;
					p_transaction_id: string;
					p_subscription_id: string | null;
					p_amount: number | null;
					p_currency: string | null;
					p_tier: string | null;
					p_credits: number;
					p_premium_until: string | null;
				};
				Returns: boolean;
			};
			/** 010 — serverless'da ishlaydigan rate limit hisoblagichi */
			check_rate_limit: {
				Args: { p_bucket: string; p_limit: number; p_window_seconds: number };
				Returns: { allowed: boolean; retry_after_seconds: number }[];
			};
			prune_rate_limits: {
				Args: Record<string, never>;
				Returns: undefined;
			};
		};
		Enums: { [_ in never]: never };
		CompositeTypes: { [_ in never]: never };
	};
};
