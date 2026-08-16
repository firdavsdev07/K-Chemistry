import { AzureOpenAI } from 'openai';
import { env } from '$env/dynamic/private';

interface CallParams {
	prompt: string;
	maxTokens?: number;
	/** Bitta chaqiruv uchun maksimal kutish (ms). Default 25s. */
	timeoutMs?: number;
}

interface InternalCallParams extends CallParams {
	/** `response_format: json_object` — modelning dekodlashini cheklaydi. */
	jsonMode?: boolean;
}

const DEFAULT_TIMEOUT_MS = 25_000;
const MAX_ATTEMPTS = 3;

/** Javob `max_tokens` chegarasiga urilib kesilgan — qayta urinish yordam bermaydi. */
class TruncatedResponseError extends Error {}

/**
 * Azure OpenAI (gpt-4o) chaqiruvi.
 *
 * MODEL: Azure'da model nomi emas, DEPLOYMENT nomi uzatiladi. Shuning uchun
 * chaqiruvchi model tanlamaydi — u `AZURE_OPENAI_DEPLOYMENT_NAME` dan olinadi.
 *
 * TIMEOUT: har urinishning qat'iy muddati bor — aks holda javob kelmasa so'rov
 * Vercel funksiyasining limitigacha osilib qolardi va foydalanuvchi "muzlab
 * qolgan" sahifani ko'rardi.
 *
 * RETRY: 429 (rate limit), 5xx, tarmoq uzilishi va timeout — hammasi o'tkinchi
 * xato deb qaraladi va progressiv kutish bilan qayta uriniladi.
 *
 * `$env/dynamic/private` ataylab — `static` bo'lsa kalit .env da yo'qligida
 * BUTUN BUILD sinardi.
 */
async function call(params: InternalCallParams): Promise<string> {
	const apiKey = env.AZURE_OPENAI_API_KEY;
	if (!apiKey) {
		throw new Error('AZURE_OPENAI_API_KEY sozlanmagan — matnli AI ishlamaydi');
	}

	const endpoint = env.AZURE_OPENAI_ENDPOINT;
	if (!endpoint) {
		throw new Error('AZURE_OPENAI_ENDPOINT sozlanmagan — matnli AI ishlamaydi');
	}

	const deployment = env.AZURE_OPENAI_DEPLOYMENT_NAME || 'gpt-4o';
	const apiVersion = env.AZURE_OPENAI_API_VERSION || '2024-12-01-preview';

	const client = new AzureOpenAI({ endpoint, apiKey, apiVersion, deployment });

	let lastErr: unknown;

	for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? DEFAULT_TIMEOUT_MS);

		try {
			const response = await client.chat.completions.create(
				{
					model: deployment,
					max_tokens: params.maxTokens ?? 1024,
					messages: [{ role: 'user', content: params.prompt }],
					...(params.jsonMode ? { response_format: { type: 'json_object' as const } } : {})
				},
				{ signal: controller.signal }
			);

			const choice = response.choices[0];

			// `length` = javob max_tokens'ga urilib KESILGAN. JSON rejimida ham
			// kesilgan javob yaroqsiz bo'ladi — buni aniq aytmasak, keyinroq
			// tushunarsiz "parse xatosi" bo'lib chiqadi.
			if (choice?.finish_reason === 'length') {
				throw new TruncatedResponseError(
					`AI javobi max_tokens (${params.maxTokens ?? 1024}) chegarasida kesildi`
				);
			}

			return choice?.message?.content ?? '';
		} catch (err) {
			lastErr = err;
			console.error(`[azure-openai] urinish ${attempt + 1}/${MAX_ATTEMPTS} muvaffaqiyatsiz:`, err);

			const status = (err as { status?: number })?.status;

			// Kesilgan javobni qayta so'rash ma'nosiz — natija yana kesiladi,
			// faqat token va vaqt sarflanadi. maxTokens'ni oshirish kerak.
			if (err instanceof TruncatedResponseError) throw err;

			const isTransient =
				status === 429 ||
				(typeof status === 'number' && status >= 500) ||
				status === undefined ||
				(err as { name?: string })?.name === 'AbortError';

			if (isTransient && attempt < MAX_ATTEMPTS - 1) {
				await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
				continue;
			}

			throw err;
		} finally {
			clearTimeout(timer);
		}
	}

	throw lastErr;
}

/** Oddiy matnli javob — JSON parse qilish shart bo'lmagan bosqichlar uchun. */
export async function aiText(params: CallParams): Promise<string> {
	return call(params);
}

/**
 * Javobdan BIRINCHI TO'LIQ JSON obyektini ajratib oladi.
 *
 * NEGA qavatma-qavat sanash, oddiy regex emas: avval `text.match(/\{[\s\S]*\}/)`
 * ishlatilardi — u ochlik bilan OXIRGI `}` gacha oladi. gpt-4o javobni ```json
 * bloki bilan o'rab, ortidan qo'shimcha izoh yozsa (yoki ikkinchi obyekt qo'shsa),
 * regex ikkalasini bitta satrga qo'shib berardi va `JSON.parse` "Unexpected
 * non-whitespace character after JSON" bilan yiqilardi — natijada foydalanuvchi
 * butun o'qishini yo'qotardi (503).
 *
 * Qatorlar ichidagi `{`/`}` hisobga olinmaydi (masalan matnda "{" bo'lsa),
 * shuning uchun string va escape holati ham kuzatiladi.
 */
function extractFirstJsonObject(text: string): string | null {
	const start = text.indexOf('{');
	if (start === -1) return null;

	let depth = 0;
	let inString = false;
	let escaped = false;

	for (let i = start; i < text.length; i++) {
		const ch = text[i];

		if (inString) {
			if (escaped) escaped = false;
			else if (ch === '\\') escaped = true;
			else if (ch === '"') inString = false;
			continue;
		}

		if (ch === '"') inString = true;
		else if (ch === '{') depth++;
		else if (ch === '}') {
			depth--;
			if (depth === 0) return text.slice(start, i + 1);
		}
	}

	return null; // ochilgan-u yopilmagan — javob yarim kelgan
}

/**
 * JSON kutilgan chaqiruv.
 *
 * `response_format: json_object` (Azure JSON mode) SHART — usiz gpt-4o javobni
 * ```json bloki bilan o'raydi, ortidan izoh qo'shadi yoki matn ichida qochirilmagan
 * tirnoq qoldiradi. Bularning har biri `JSON.parse` ni yiqitadi va foydalanuvchi
 * 503 ("The stars are busy") olib, butun o'qishini yo'qotadi — muammo TASODIFIY
 * chiqadi, ya'ni bir test o'tib, keyingisi yiqiladi. JSON rejimi modelning
 * dekodlashini cheklab, sintaktik to'g'ri JSON'ni kafolatlaydi (5/5 jonli
 * chaqiruvda tekshirildi). Diqqat: bu rejim promptda "JSON" so'zi bo'lishini
 * talab qiladi — writer/researcher promptlarida bor.
 *
 * Quyidagi ajratib olish esa qo'shimcha himoya qatlami sifatida qoldirilgan.
 */
export async function aiJSON<T>(params: CallParams): Promise<T> {
	const text = await call({ ...params, jsonMode: true });
	const block = extractFirstJsonObject(text);

	if (!block) {
		console.error('[azure-openai] javobda JSON obyekti topilmadi:', text.slice(0, 300));
		throw new Error('Invalid AI response format');
	}

	try {
		return JSON.parse(block) as T;
	} catch (e) {
		// Xom javobni logga yozamiz — aks holda parse xatosini tashxislash uchun
		// hech qanday iz qolmaydi (aynan shu holat 503'ni jimgina keltirib chiqargan edi).
		console.error('[azure-openai] JSON parse xatosi:', (e as Error).message);
		console.error('[azure-openai] xom javob (ilk 500):', text.slice(0, 500));
		throw new Error('Invalid AI response format');
	}
}
