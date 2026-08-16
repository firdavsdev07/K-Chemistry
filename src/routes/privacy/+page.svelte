<script lang="ts">
	import StarField from '$lib/components/StarField.svelte';

	const lastUpdated = 'August 3, 2026';
</script>

<svelte:head>
	<title>Privacy Policy — K-Chemistry</title>
	<meta name="description" content="How K-Chemistry collects, stores, and deletes your data — including uploaded photos." />
	<meta name="robots" content="index, follow" />
</svelte:head>

<div class="min-h-dvh relative text-white bg-space pb-24">
	<div class="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
		<StarField />
	</div>

	<div class="max-w-3xl mx-auto px-6">
		<header class="py-8 flex items-center justify-between border-b border-white/5 mb-12">
			<a href="/" class="text-ink-2 hover:text-white transition-colors text-sm">← Home</a>
			<span class="text-xs font-semibold tracking-[0.2em] text-ink-3 uppercase">✦ K-Chemistry</span>
		</header>

		<article class="legal">
			<h1>Privacy Policy</h1>
			<p class="meta">Last updated: {lastUpdated}</p>

			<p>
				K-Chemistry is an entertainment service that generates a fictional "compatibility reading"
				between you and a K-pop artist. This page explains exactly what we store, where it goes,
				and how to get it deleted.
			</p>

			<h2>1. What we collect</h2>
			<ul>
				<li>
					<strong>Test inputs</strong> — the name you type, your MBTI, birth date, and the
					interests/dislikes you select. These are used to generate your reading and are stored
					with the result so the result link keeps working.
				</li>
				<li>
					<strong>Account data</strong> — if you sign in, your email address and the profile
					created by our authentication provider (Supabase Auth).
				</li>
				<li>
					<strong>Photos you upload</strong> — optional. Only used to generate your AI card.
					See section 3.
				</li>
				<li>
					<strong>Payment records</strong> — order ID, amount, currency and status. We never see
					or store your card details; payments are handled entirely by Lemon Squeezy.
				</li>
			</ul>

			<h2>2. Anonymous results are public by link</h2>
			<p>
				Every result gets a shareable link. Anyone who has the link can view the result page,
				including the name you entered and your score. Do not enter information you would not
				want a stranger to see. Premium sections of a reading are only shown to the account that
				owns the result.
			</p>

			<h2>3. Photos and biometric-adjacent data</h2>
			<p>
				If you use the AI Studio, you may upload a photo of your face. This is sensitive personal
				data and we treat it accordingly:
			</p>
			<ul>
				<li>It is stored in a <strong>private</strong> storage bucket, readable only by your own account.</li>
				<li>
					To generate a card, the photo is sent to <strong>Replicate</strong>, a third-party AI
					image provider, for processing. It leaves our servers for that purpose only.
				</li>
				<li>We do not use your photo to train any model, and we do not share it with anyone else.</li>
				<li>
					You can delete it at any time from your dashboard. Deleting it removes the stored file
					and clears the reference on your profile.
				</li>
			</ul>
			<p>
				<strong>Uploading a photo is entirely optional</strong> and requires your explicit action.
				If you never upload one, we never have one.
			</p>

			<h2>4. AI processing</h2>
			<p>
				Your text inputs are sent to <strong>Microsoft Azure OpenAI</strong> to generate the written reading, and
				(if you use the AI Studio) your photo is sent to <strong>Replicate</strong> to generate
				the card image. Both are third-party processors with their own terms and privacy policies.
			</p>

			<h2>5. Retention</h2>
			<ul>
				<li>Test results: kept until you ask us to delete them.</li>
				<li>Uploaded photos: kept until you delete them, or until your account is deleted.</li>
				<li>Payment records: kept as required for accounting and refund handling.</li>
			</ul>

			<h2>6. Your rights</h2>
			<p>
				You can request access to, correction of, or deletion of your data — including a full
				account deletion — by contacting us. We will action deletion requests within 30 days.
				If you are in the EU/EEA or UK, this includes your rights under the GDPR.
			</p>

			<h2>7. Cookies</h2>
			<p>
				We use a session cookie to keep you signed in, and privacy-friendly aggregate analytics
				(Vercel Analytics) to count page views. We do not use advertising or cross-site tracking
				cookies.
			</p>

			<h2>8. Children</h2>
			<p>
				K-Chemistry is not intended for children under 13. We do not knowingly collect data from
				them. If you believe a child has uploaded a photo, contact us and we will delete it.
			</p>

			<h2>9. Contact</h2>
			<p>
				Use the contact form on the homepage for any privacy request, or write to the address
				listed there.
			</p>

			<p class="footnote">
				See also our <a href="/terms">Terms of Service</a>.
			</p>
		</article>
	</div>
</div>

<style>
	.legal {
		color: rgba(255, 255, 255, 0.72);
		line-height: 1.75;
		font-size: 0.95rem;
	}
	.legal :global(h1) {
		font-family: 'Playfair Display', Georgia, serif;
		font-size: 2.5rem;
		color: #fff;
		margin-bottom: 0.5rem;
	}
	.legal :global(h2) {
		font-family: 'Playfair Display', Georgia, serif;
		font-size: 1.35rem;
		color: #fff;
		margin: 2.5rem 0 0.75rem;
	}
	.legal :global(p) {
		margin-bottom: 1rem;
	}
	.legal :global(ul) {
		margin: 0 0 1rem 1.1rem;
		list-style: disc;
	}
	.legal :global(li) {
		margin-bottom: 0.5rem;
	}
	.legal :global(strong) {
		color: rgba(255, 255, 255, 0.92);
	}
	.legal :global(a) {
		color: #c084fc;
		text-decoration: underline;
	}
	.meta {
		font-size: 0.8rem;
		color: rgba(255, 255, 255, 0.55);
		margin-bottom: 2rem !important;
	}
	.footnote {
		margin-top: 3rem;
		padding-top: 1.5rem;
		border-top: 1px solid rgba(255, 255, 255, 0.07);
		font-size: 0.85rem;
	}
</style>
