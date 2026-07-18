import { writeReading } from './writer';
import type { CompatibilityInput, CompatibilityResult } from './types';

export type { CompatibilityInput, CompatibilityResult };
export { researchIdol } from './researcher';
export type { ResearchedIdol } from './researcher';

export async function runCompatibilityPipeline(
	input: CompatibilityInput
): Promise<CompatibilityResult> {
	return writeReading(input);
}
