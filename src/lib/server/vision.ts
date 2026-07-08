import { getGroqKey, reportRateLimited } from '$lib/server/ai/keys';

// Foydalanuvchi jinsini FOTODAN aniqlaydi (ism-taxmin emas!) — duo karta baza
// promptida to'g'ri gavda chizilishi uchun. Aniqlanmasa null (prompt "person" ishlatadi).
export async function detectGenderFromPhoto(base64Jpeg: string): Promise<'man' | 'woman' | null> {
	const key = getGroqKey();
	try {
		const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
			method: 'POST',
			headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				model: 'meta-llama/llama-4-scout-17b-16e-instruct',
				messages: [
					{
						role: 'user',
						content: [
							{
								type: 'text',
								text: 'Does the person in this photo appear to be a man or a woman? Answer with exactly one word: "man" or "woman".'
							},
							{ type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64Jpeg}` } }
						]
					}
				],
				max_tokens: 5,
				temperature: 0
			})
		});
		if (res.status === 429) {
			reportRateLimited(key);
			return null;
		}
		if (!res.ok) return null;
		const data = await res.json();
		const answer = (data.choices?.[0]?.message?.content ?? '').toLowerCase();
		if (answer.includes('woman')) return 'woman';
		if (answer.includes('man')) return 'man';
		return null;
	} catch {
		return null;
	}
}
