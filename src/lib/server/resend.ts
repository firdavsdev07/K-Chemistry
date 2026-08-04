import { env } from '$env/dynamic/private';

// DIQQAT: `$env/dynamic/private` — `static` EMAS. Static build vaqtida hal
// bo'ladi, ya'ni bu o'zgaruvchi .env da bo'lmasa (yoki izohga olinsa) BUTUN
// BUILD sinadi. Resend ixtiyoriy integratsiya — u sozlanmagani uchun deploy
// to'xtab qolmasligi kerak.

export async function sendCosmicEmail(options: {
	to: string;
	subject: string;
	title: string;
	bodyHtml: string;
	buttonText?: string;
	buttonUrl?: string;
}) {
	const RESEND_API_KEY = env.RESEND_API_KEY;
	if (!RESEND_API_KEY) {
		console.error('RESEND_API_KEY env variable is missing.');
		return { success: false, error: 'Resend API key not configured' };
	}

	const buttonMarkup = options.buttonText && options.buttonUrl
		? `
		<div style="text-align: center; margin: 35px 0;">
			<a href="${options.buttonUrl}" style="background: linear-gradient(135deg, #7c3aed 0%, #ec4899 100%); color: #ffffff; padding: 14px 35px; font-weight: bold; text-decoration: none; border-radius: 12px; font-size: 13px; display: inline-block; box-shadow: 0 8px 24px rgba(124, 58, 237, 0.4); letter-spacing: 0.5px;">
				${options.buttonText}
			</a>
		</div>
		`
		: '';

	const html = `
	<!DOCTYPE html>
	<html>
	<head>
		<meta charset="utf-8">
		<meta name="viewport" content="width=device-width, initial-scale=1.0">
		<title>${options.subject}</title>
	</head>
	<body style="margin: 0; padding: 0; background-color: #040408; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #ffffff; -webkit-font-smoothing: antialiased;">
		<div style="max-width: 600px; margin: 0 auto; padding: 0 20px;">
			<div style="background: linear-gradient(180deg, #090915 0%, #05050a 100%); border: 1px solid rgba(168, 85, 247, 0.25); border-radius: 24px; margin-top: 40px; margin-bottom: 40px; padding: 40px; box-shadow: 0 20px 50px rgba(0,0,0,0.6); overflow: hidden; position: relative;">
				
				<!-- Top Cosmic Border Light Effect -->
				<div style="height: 3px; background: linear-gradient(90deg, #7c3aed, #ec4899); position: absolute; top: 0; left: 0; right: 0;"></div>

				<!-- Header Brand -->
				<div style="text-align: center; margin-bottom: 40px;">
					<span style="color: #a855f7; font-size: 24px; vertical-align: middle; display: inline-block; margin-bottom: 5px;">✦</span>
					<h2 style="font-size: 26px; font-weight: 800; margin: 0; color: #ffffff; letter-spacing: 1px; font-family: 'Playfair Display', Georgia, serif; line-height: 1;">
						<span style="color: #a855f7;">K</span>-Chemistry
					</h2>
					<p style="font-size: 9px; text-transform: uppercase; letter-spacing: 2px; color: rgba(255,255,255,0.4); margin: 6px 0 0 0;">
						Cosmic Compatibility & AI Studio
					</p>
				</div>

				<!-- Content Box -->
				<div style="padding: 30px; border-radius: 16px; background-color: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); box-shadow: inset 0 1px 1px rgba(255,255,255,0.05);">
					<h3 style="font-size: 20px; font-weight: 700; color: #ffffff; text-align: center; margin-top: 0; margin-bottom: 20px; letter-spacing: -0.5px; font-family: 'Playfair Display', Georgia, serif;">
						${options.title}
					</h3>
					
					<div style="font-size: 13.5px; line-height: 1.7; color: rgba(255,255,255,0.75); text-align: center;">
						${options.bodyHtml}
					</div>

					${buttonMarkup}
				</div>

				<!-- Cosmic Divider -->
				<div style="height: 1px; background: linear-gradient(90deg, transparent, rgba(168,85,247,0.2), transparent); margin: 40px 0 30px 0;"></div>

				<!-- Footer -->
				<div style="text-align: center; font-size: 10px; color: rgba(255,255,255,0.35); line-height: 1.6;">
					<p style="margin: 0 0 5px 0;">This transmission is securely delivered via Cosmic Notification Protocol.</p>
					<p style="margin: 0;">© 2026 K-Chemistry. For entertainment purposes only.</p>
				</div>
			</div>
		</div>
	</body>
	</html>
	`;

	try {
		const response = await fetch('https://api.resend.com/emails', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${RESEND_API_KEY}`
			},
			body: JSON.stringify({
				from: 'K-Chemistry <noreply@resend.dev>',
				to: [options.to],
				subject: options.subject,
				html
			})
		});

		const result = await response.json();
		if (response.ok) {
			return { success: true, data: result };
		} else {
			return { success: false, error: result.message || 'Failed to send email' };
		}
	} catch (err: any) {
		console.error('Error sending email via Resend:', err);
		return { success: false, error: err.message || 'Internal connection error' };
	}
}
