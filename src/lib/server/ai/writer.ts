import { groqJSON } from './client';
import type { CompatibilityInput, CompatibilityResult } from './types';

/** Turns the thinker's raw analysis into the final poetic, user-facing reading. */
export async function writeReading(
	input: CompatibilityInput,
	analysis: string
): Promise<CompatibilityResult> {
	const prompt = `You are K-Chemistry AI, a fun and engaging K-pop compatibility oracle. Turn the analyst notes below into a magical, entertaining reading for the fan — creative, engaging, slightly poetic. Never mention MBTI letters, zodiac names, or that this came from "analysis" — make it feel intuitive and cosmic, not clinical.

Analyst notes:
${analysis}

Fan: ${input.userName}
Idol: ${input.idolName} (${input.idolGroup})

Return ONLY valid JSON with this exact structure:
{
  "score": <number 1-100, matching the analyst notes>,
  "freeInsights": [
    "<insight 1 - 1-2 sentences about your connection energy>",
    "<insight 2 - 1-2 sentences about shared vibes>",
    "<insight 3 - 1-2 sentences about why this pairing makes sense>"
  ],
  "premiumData": {
    "howIdolSeesYou": "<2-3 sentences from idol's perspective about the fan>",
    "dangerousSide": "<1-2 sentences about the intense/passionate side of this connection>",
    "bestMatchInGroup": "<idol name or group member name and brief reason why>",
    "idolMessage": "<A short personal message as if written by the idol to this fan, 2-3 sentences, romantic/friendly tone>"
  }
}`;

	return groqJSON<CompatibilityResult>({
		model: 'llama-3.3-70b-versatile',
		prompt,
		maxTokens: 1024
	});
}
