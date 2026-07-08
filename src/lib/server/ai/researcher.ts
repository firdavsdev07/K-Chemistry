import { groqJSON } from './client';

export interface ResearchedIdol {
	found: true;
	name: string;
	group_name: string;
	mbti: string;
	zodiac: string;
	gender: 'male' | 'female';
	color: string;
	color_rgb: string;
	keywords: string[];
}

type ResearchResult = ResearchedIdol | { found: false };

/** Looks up an idol that isn't in our DB yet. Runs once per new idol — the result
 *  gets cached in the `idols` table by the caller, so this never re-runs for the
 *  same name.
 *
 *  Note: this was originally built on Groq's web-search `compound`/`compound-mini`
 *  systems, but both throw a 413 "request_too_large" here regardless of prompt
 *  size — their internal search-result injection appears to blow past some
 *  request-size ceiling for well-known queries. Using a plain trained-knowledge
 *  model instead: for public K-pop idols (our actual use case) that knowledge is
 *  stable and well-documented, so it's no less accurate and far more reliable. */
export async function researchIdol(query: string): Promise<ResearchedIdol | null> {
	const prompt = `You are a K-pop knowledge assistant. Someone searched for a K-pop idol named "${query}" who is not yet in our database.

Based on your knowledge, verify this is a real, currently or recently active K-pop idol (soloist or group member) — not a fictional character, non-K-pop celebrity, or nonsense input.

If you cannot confirm this is a real K-pop idol, respond with ONLY this JSON and nothing else:
{"found": false}

If confirmed, respond with ONLY this JSON and nothing else (no explanation, no markdown):
{
  "found": true,
  "name": "<Group name + stage name, e.g. \\"BTS Jungkook\\", or just stage name if a soloist>",
  "group_name": "<group name, or empty string if soloist>",
  "mbti": "<their publicly reported MBTI type in 4-letter format, or your best-informed guess if not publicly known>",
  "zodiac": "<zodiac sign based on their real birth date>",
  "gender": "male or female",
  "color": "<a hex color fitting their group's official color or personal aesthetic>",
  "color_rgb": "<the same color as R,G,B decimal, e.g. \\"168,85,247\\">",
  "keywords": ["<5 lowercase personality/aesthetic keywords>"]
}`;

	const result = await groqJSON<ResearchResult>({
		model: 'llama-3.3-70b-versatile',
		prompt,
		maxTokens: 500
	});

	if (!result.found) return null;
	return result;
}
