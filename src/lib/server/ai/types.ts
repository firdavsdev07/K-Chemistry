export interface CompatibilityInput {
	userName: string;
	userMBTI: string;
	userBirthDate: string;
	idolName: string;
	idolGroup: string;
	idolMBTI: string;
	idolZodiac: string;
	idolKeywords: string[];
}

export interface CompatibilityResult {
	score: number;
	freeInsights: string[];
	premiumData: {
		howIdolSeesYou: string;
		dangerousSide: string;
		bestMatchInGroup: string;
		idolMessage: string;
	};
}
