export interface CompatibilityInput {
	userName: string;
	userMbti?: string;
	userBirthYear: string;
	userBirthMonth: string;
	userBirthDay: string;
	userHobbies: string[];
	userDislikes: string[];
	userFavColors: string[];
	userFavAnimals: string[];
	userVibeDescription?: string;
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
		twinFlameKarma: string;
		loveLanguage: string;
		destinyProphecy: string;
	};
}
