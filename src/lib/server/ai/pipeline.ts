import { analyzeConnection } from './thinker';
import { writeReading } from './writer';
import type { CompatibilityInput, CompatibilityResult } from './types';

export type { CompatibilityInput, CompatibilityResult };
export { researchIdol } from './researcher';
export type { ResearchedIdol } from './researcher';

export async function runCompatibilityPipeline(
	input: CompatibilityInput
): Promise<CompatibilityResult> {
	const analysis = await analyzeConnection(input);
	return writeReading(input, analysis);
}
