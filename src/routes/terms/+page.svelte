<script lang="ts">
	import StarField from '$lib/components/StarField.svelte';

	const lastUpdated = 'August 3, 2026';
</script>

<svelte:head>
	<title>Terms of Service — K-Chemistry</title>
	<meta name="description" content="Terms of Service for K-Chemistry — entertainment use, credits, refunds, and content rules." />
	<meta name="robots" content="index, follow" />
</svelte:head>

<div class="min-h-dvh relative text-white bg-[#050507] pb-24">
	<div class="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
		<StarField />
	</div>

	<div class="max-w-3xl mx-auto px-6">
		<header class="py-8 flex items-center justify-between border-b border-white/5 mb-12">
			<a href="/" class="text-white/50 hover:text-white transition-colors text-sm">← Home</a>
			<span class="text-xs font-semibold tracking-[0.2em] text-white/30 uppercase">✦ K-Chemistry</span>
		</header>

		<article class="legal">
			<h1>Terms of Service</h1>
			<p class="meta">Last updated: {lastUpdated}</p>

			<h2>1. Entertainment only</h2>
			<p>
				K-Chemistry produces <strong>fictional, AI-generated entertainment content</strong>. Scores,
				readings, "messages from the idol", and generated images are imaginative works. They are
				not statements of fact, not predictions, not psychological or astrological advice, and
				they do not represent the real views, words, or endorsement of any artist, group, or
				agency.
			</p>

			<h2>2. Relationship to artists and agencies</h2>
			<p>
				K-Chemistry is an independent fan project. It is <strong>not affiliated with, endorsed by,
				or sponsored by</strong> any artist, group, label, or agency. Artist names are used
				nominatively to identify the subject of a fan reading. Generated artwork is a stylized
				illustration, never presented as a real photograph.
			</p>
			<p>
				If you are a rights holder and want a specific artist removed from the catalogue, contact
				us and we will remove them.
			</p>

			<h2>3. Your account</h2>
			<p>
				You must be at least 13 years old to use K-Chemistry. You are responsible for activity on
				your account. Do not share your login.
			</p>

			<h2>4. Acceptable use</h2>
			<p>You agree not to:</p>
			<ul>
				<li>upload a photo of anyone other than yourself, or of someone who has not consented;</li>
				<li>
					request or attempt to generate sexual, nude, violent, hateful, or otherwise harmful
					imagery — in particular any depiction that could be mistaken for a real photograph of a
					real person;
				</li>
				<li>use the service to harass, defame, or impersonate anyone;</li>
				<li>attempt to bypass credit limits, rate limits, or payment.</li>
			</ul>
			<p>
				Custom prompts are filtered automatically. Attempting to evade those filters is a breach of
				these terms and may result in immediate termination without refund.
			</p>

			<h2>5. Credits and payment</h2>
			<ul>
				<li>Paid plans grant a fixed number of credits. Generating one AI card costs 10 credits.</li>
				<li>
					If a generation fails for a technical reason, the credits for that attempt are returned
					to your balance automatically.
				</li>
				<li>Credits have no cash value and cannot be transferred or exchanged.</li>
				<li>
					Payments are processed by <strong>Lemon Squeezy</strong>, which acts as merchant of
					record. Their terms apply to the transaction itself.
				</li>
			</ul>

			<h2>6. Refunds</h2>
			<p>
				If something goes wrong — you were charged incorrectly, or credits were not delivered —
				contact us and we will make it right. Refund requests for unused credits made within 14
				days of purchase will be honoured. Credits already spent on successful generations are
				generally non-refundable.
			</p>

			<h2>7. Cancellation</h2>
			<p>
				You can cancel a subscription at any time. Cancelling stops future renewals; your access
				and remaining credits stay active until the end of the period you have already paid for.
			</p>

			<h2>8. Content you generate</h2>
			<p>
				You may use cards you generate for personal, non-commercial purposes — including posting
				them on social media. You may not sell them, or present them as official artist merchandise
				or as authentic photographs.
			</p>

			<h2>9. Availability</h2>
			<p>
				The service is provided "as is". AI providers can be slow or unavailable, and we may change
				or discontinue features. We do not guarantee uninterrupted availability.
			</p>

			<h2>10. Limitation of liability</h2>
			<p>
				To the extent permitted by law, our total liability for any claim relating to the service
				is limited to the amount you paid us in the 12 months before the claim.
			</p>

			<h2>11. Changes</h2>
			<p>
				We may update these terms. Material changes will be reflected in the "last updated" date
				above. Continuing to use the service after a change means you accept it.
			</p>

			<p class="footnote">
				See also our <a href="/privacy">Privacy Policy</a>.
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
		color: rgba(255, 255, 255, 0.35);
		margin-bottom: 2rem !important;
	}
	.footnote {
		margin-top: 3rem;
		padding-top: 1.5rem;
		border-top: 1px solid rgba(255, 255, 255, 0.07);
		font-size: 0.85rem;
	}
</style>
