import { groqJSON } from './client';
import type { CompatibilityInput, CompatibilityResult } from './types';

/** Generates the final compatibility reading directly from user input in one fast call. */
export async function writeReading(
	input: CompatibilityInput
): Promise<CompatibilityResult> {
	const prompt = `You are K-Chemistry AI, a fun, engaging, and highly accurate K-pop compatibility oracle. Analyze the compatibility between this fan and their K-pop bias using their birth astrology alignment, matching or contrasting hobbies, likes, dislikes, favorite color, and favorite animal.
Generate a magical, entertaining, and slightly poetic reading. Never mention that this came from a structured list of inputs — make it feel intuitive, cosmic, and deeply personal.

Fan Profile:
- Name: ${input.userName}
- MBTI: ${input.userMbti || 'Unknown'}
- Birth Date: ${input.userBirthYear}-${input.userBirthMonth}-${input.userBirthDay} (use this full date to calculate their exact zodiac sign and Chinese zodiac animal year dynamically)
- Hobbies/Interests: ${input.userHobbies.join(', ')}
- Dislikes/Aversions: ${input.userDislikes.join(', ')}
- Favorite Color: ${input.userFavColors.join(', ')}
- Favorite Animal: ${input.userFavAnimals.join(', ')}
- Custom Vibe Description (optional self-description): ${input.userVibeDescription || 'Not provided'}

Idol Profile:
- Name: ${input.idolName} (${input.idolGroup})
- MBTI: ${input.idolMBTI}
- Zodiac: ${input.idolZodiac}
- Keywords/Vibe: ${input.idolKeywords.join(', ')}

Scoring Guidelines:
- Calculate a realistic chemistry compatibility score (45% to 98%).
- IMPORTANT: Do NOT always output high scores. If traits are contrasting or zodiac coordinates clash, output a realistic lower score (e.g. 50-70%). Do not restrict yourself above 82%. Allow a healthy diversity.
- 85%+ should represent rare, ultimate cosmic synchronization.
- Base the score dynamically on the alignment of MBTI traits, astrological synergy, and shared energy from the profile interests.

Return ONLY valid JSON with this exact structure:
{
  "score": <number 45-98 based on realistic MBTI/Zodiac and matching traits compatibility>,
  "freeInsights": [
    "<insight 1 - 2-3 sentences about your connection energy, referencing their hobbies/favorites>",
    "<insight 2 - 2-3 sentences about shared vibes or how you navigate things you dislike>",
    "<insight 3 - 2-3 sentences about why this pairing makes sense astrologically>"
  ],
  "premiumData": {
    "howIdolSeesYou": "<A detailed paragraph of 3-4 sentences reacting to their hobbies/dislikes from the idol's perspective. Give meaningful, fun insights. Keep it under 65 words.>",
    "dangerousSide": "<A detailed paragraph of 3-4 sentences about the intense or hidden conflicts of this pairing. Keep it under 65 words.>",
    "bestMatchInGroup": "<name of member and a detailed explanation of why they align. Keep it under 45 words.>",
    "idolMessage": "<A personal message from the idol using their name. Must be a warm, engaging paragraph of 3-4 sentences. Keep it under 75 words.>",
    "twinFlameKarma": "<A detailed paragraph of 2-3 sentences about astrological past-life resonance. Keep it under 55 words.>",
    "loveLanguage": "<A detailed paragraph of 2-3 sentences about affection synergy. Keep it under 55 words.>",
    "destinyProphecy": "<A detailed paragraph of 2-3 sentences predicting their path crossing scenario. Keep it under 55 words.>"
  }
}`;

	return groqJSON<CompatibilityResult>({
		model: 'llama-3.3-70b-versatile',
		prompt,
		maxTokens: 1024
	});
}
