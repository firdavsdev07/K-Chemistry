import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { hasTelegram, sendTelegram } from '$lib/server/telegram';

/** Telegram Markdown'da maxsus ma'noga ega belgilarni zararsizlantiradi —
 *  aks holda foydalanuvchi xabaridagi `*` yoki `_` butun yuborishni buzadi. */
function escapeMd(value: unknown): string {
	return String(value ?? '').replace(/([_*`[\]])/g, '\\$1');
}

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { name, email, subject, message } = await request.json();

		if (!name || !email || !subject || !message) {
			return json({ success: false, error: 'All fields are required.' }, { status: 400 });
		}

		if (!hasTelegram()) {
			console.error('Telegram bot credentials are not configured.');
			return json(
				{ success: false, error: 'Notification system is currently offline.' },
				{ status: 500 }
			);
		}

		const telegramText = `✉️ *New Contact Form Message*

👤 *Name:* ${escapeMd(name)}
📧 *Email:* ${escapeMd(email)}
🏷️ *Subject:* ${escapeMd(subject)}

📝 *Message:*
${escapeMd(message)}`;

		const sent = await sendTelegram(telegramText, 'Markdown');
		if (!sent) {
			return json(
				{ success: false, error: 'Failed to deliver message via Telegram.' },
				{ status: 500 }
			);
		}

		return json({ success: true });
	} catch (err) {
		console.error('Failed to process contact form submission:', err);
		return json({ success: false, error: 'Internal server error' }, { status: 500 });
	}
};
