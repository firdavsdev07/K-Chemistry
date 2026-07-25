import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } from '$env/static/private';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { name, email, subject, message } = await request.json();

		if (!name || !email || !subject || !message) {
			return json({ success: false, error: 'All fields are required.' }, { status: 400 });
		}

		if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
			console.error('Telegram bot credentials are not configured.');
			return json({ success: false, error: 'Notification system is currently offline.' }, { status: 500 });
		}

		// Format message for Telegram (Markdown)
		const telegramText = `✉️ *New Contact Form Message*

👤 *Name:* ${name}
📧 *Email:* ${email}
🏷️ *Subject:* ${subject}

📝 *Message:*
${message}`;

		// Send message via Telegram Bot API
		const telegramUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
		const response = await fetch(telegramUrl, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				chat_id: TELEGRAM_CHAT_ID,
				text: telegramText,
				parse_mode: 'Markdown'
			})
		});

		const result = await response.json();

		if (response.ok && result.ok) {
			return json({ success: true });
		} else {
			console.error('Telegram API error response:', result);
			return json({ success: false, error: 'Failed to deliver message via Telegram.' }, { status: 500 });
		}
	} catch (err: any) {
		console.error('Failed to process contact form submission:', err);
		return json({ success: false, error: err.message || 'Internal server error' }, { status: 500 });
	}
};
