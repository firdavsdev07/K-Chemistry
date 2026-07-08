import { groqText } from './client';
import type { CompatibilityInput } from './types';

/** Raw analytical reasoning — never shown to the user directly. The writer stage
 *  turns this into the polished, poetic reading. Splitting the two means the
 *  creative pass is grounded in something more concrete than "just be creative". */
export async function analyzeConnection(input: CompatibilityInput): Promise<string> {
	const prompt = `Analyze the compatibility between a K-pop fan and their idol like a data-driven MBTI/astrology analyst. Be concrete and specific — reference actual MBTI cognitive-function dynamics and zodiac traits, not generic statements.

Fan: ${input.userName}, MBTI ${input.userMBTI}, born ${input.userBirthDate}
Idol: ${input.idolName} (${input.idolGroup}), MBTI ${input.idolMBTI}, zodiac ${input.idolZodiac}, known for: ${input.idolKeywords.join(', ')}

Cover, in a few sentences each:
1. A compatibility score 1-100 and the concrete reasoning behind it
2. The strongest point of connection between these two personalities
3. Where friction or tension might realistically exist
4. What "dangerous"/intense energy this specific pairing has
5. Who else in the idol's group might match this fan better, and why

Keep it analytical and concise — this is internal reasoning, not the final user-facing text.`;

	return groqText({ model: 'openai/gpt-oss-120b', prompt, maxTokens: 700 });
}
