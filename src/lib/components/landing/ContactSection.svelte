<script lang="ts">
	let loading = $state(false);
	let success = $state(false);
	let error = $state('');

	let name = $state('');
	let email = $state('');
	let subject = $state('General Question');
	let message = $state('');

	async function handleSubmit(e: Event) {
		e.preventDefault();
		loading = true;
		error = '';
		success = false;

		try {
			const response = await fetch('/api/contact', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ name, email, subject, message })
			});

			const result = await response.json();

			if (response.ok && result.success) {
				success = true;
				name = '';
				email = '';
				message = '';
				setTimeout(() => { success = false; }, 6000);
			} else {
				error = result.error || 'Failed to deliver transmission.';
			}
		} catch (err: any) {
			error = 'Connection to cosmic signal lost. Try again.';
		} finally {
			loading = false;
		}
	}
</script>

<section class="relative py-28 px-6 z-10 bg-[#040408] border-t border-white/5">
	<div class="w-full max-w-2xl mx-auto space-y-12">

		<div class="text-center space-y-4">
			<p class="text-purple-400 text-[10px] uppercase tracking-[0.3em]">Get in Touch</p>
			<h2 class="text-3xl sm:text-4xl font-['Playfair_Display'] text-white">
				Send us a <span class="italic text-purple-300">message</span>
			</h2>
			<p class="text-white/40 text-sm max-w-md mx-auto leading-relaxed">
				Have a question, feedback, or want to request a new idol? We read every message.
			</p>
		</div>

			<form onsubmit={handleSubmit} class="space-y-5">
				{#if success}
					<div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs text-left flex items-start gap-2.5 animate-fadeIn">
						<div class="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold shrink-0 text-[10px]">✓</div>
						<div class="space-y-0.5">
							<h4 class="font-bold text-white">Transmission Sent</h4>
							<p class="text-white/60">Your message has been successfully broadcast to our dashboard. We will respond shortly.</p>
						</div>
					</div>
				{/if}

				{#if error}
					<div class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs text-left flex items-start gap-2.5 animate-fadeIn">
						<svg class="shrink-0 text-rose-400 mt-0.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
							<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
						</svg>
						<span>{error}</span>
					</div>
				{/if}

				<div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
					<div class="space-y-2">
						<label for="contact-name" class="text-[10px] font-bold uppercase tracking-widest text-white/40">Your Name</label>
						<input
							id="contact-name"
							name="name"
							type="text"
							placeholder="e.g. Sena"
							bind:value={name}
							required
							class="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200"
						/>
					</div>
					<div class="space-y-2">
						<label for="contact-email" class="text-[10px] font-bold uppercase tracking-widest text-white/40">Email Address</label>
						<input
							id="contact-email"
							name="email"
							type="email"
							placeholder="your@email.com"
							bind:value={email}
							required
							class="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200"
						/>
					</div>
				</div>

				<div class="space-y-2">
					<label for="contact-subject" class="text-[10px] font-bold uppercase tracking-widest text-white/40">Subject</label>
					<select
						id="contact-subject"
						name="subject"
						bind:value={subject}
						class="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white/80 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200"
					>
						<option value="General Question" class="bg-[#0c0c12]">General Question</option>
						<option value="Idol Request" class="bg-[#0c0c12]">Request a New Idol</option>
						<option value="Bug Report" class="bg-[#0c0c12]">Report a Bug</option>
						<option value="Feedback" class="bg-[#0c0c12]">Feedback & Suggestions</option>
						<option value="Payment Issue" class="bg-[#0c0c12]">Payment Issue</option>
					</select>
				</div>

				<div class="space-y-2">
					<label for="contact-message" class="text-[10px] font-bold uppercase tracking-widest text-white/40">Message</label>
					<textarea
						id="contact-message"
						name="message"
						rows="5"
						placeholder="Tell us anything — we're listening ✦"
						bind:value={message}
						required
						class="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200 resize-none"
					></textarea>
				</div>

				<button
					type="submit"
					disabled={loading}
					class="cursor-pointer w-full py-4 rounded-xl text-white font-bold text-sm hover:scale-[1.02] active:scale-100 transition-transform shadow-[0_0_20px_rgba(168,85,247,0.3)] flex items-center justify-center gap-2"
					style="background: linear-gradient(135deg, #7c3aed, #ec4899);"
				>
					{#if loading}
						<span class="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
						<span>Transmitting message...</span>
					{:else}
						<span>Send Message ✦</span>
					{/if}
				</button>
			</form>

	</div>
</section>

<style>
	@keyframes fadeIn {
		from { opacity: 0; transform: translateY(4px); }
		to { opacity: 1; transform: translateY(0); }
	}
	.animate-fadeIn {
		animation: fadeIn 0.25s ease-out forwards;
	}
</style>
