<script lang="ts">
	interface SubScores {
		zodiac: number;
		mbti: number;
		passions: number;
		aversions: number;
		energy: number;
	}
	interface Props {
		subScores: SubScores;
	}
	let { subScores }: Props = $props();
</script>

<div class="grid grid-cols-2 gap-x-6 gap-y-3.5 w-full text-xs">
	<div class="space-y-1">
		<div class="flex items-center justify-between text-white/50">
			<span>Zodiac Alignment</span>
			<span class="font-bold font-mono" style="color: #a855f7">{subScores.zodiac}%</span>
		</div>
		<div class="w-full h-1 bg-white/5 rounded-full overflow-hidden">
			<div class="h-full bg-purple-500" style="width: {subScores.zodiac}%"></div>
		</div>
	</div>
	<div class="space-y-1">
		<div class="flex items-center justify-between text-white/50">
			<span>MBTI Synergy</span>
			<span class="font-bold font-mono" style="color: #ec4899">{subScores.mbti}%</span>
		</div>
		<div class="w-full h-1 bg-white/5 rounded-full overflow-hidden">
			<div class="h-full bg-pink-500" style="width: {subScores.mbti}%"></div>
		</div>
	</div>
	<div class="space-y-1">
		<div class="flex items-center justify-between text-white/50">
			<span>Passion Resonance</span>
			<span class="font-bold font-mono" style="color: #f59e0b">{subScores.passions}%</span>
		</div>
		<div class="w-full h-1 bg-white/5 rounded-full overflow-hidden">
			<div class="h-full bg-amber-500" style="width: {subScores.passions}%"></div>
		</div>
	</div>
	<div class="space-y-1">
		<div class="flex items-center justify-between text-white/50">
			<span>Aversion Sync</span>
			<span class="font-bold font-mono" style="color: #14b8a6">{subScores.aversions}%</span>
		</div>
		<div class="w-full h-1 bg-white/5 rounded-full overflow-hidden">
			<div class="h-full bg-teal-500" style="width: {subScores.aversions}%"></div>
		</div>
	</div>
	<div class="col-span-2 space-y-1 pt-1">
		<div class="flex items-center justify-between text-white/50">
			<span>Total Energy Index</span>
			<span class="font-bold font-mono" style="color: #3b82f6">{subScores.energy}%</span>
		</div>
		<div class="w-full h-1 bg-white/5 rounded-full overflow-hidden">
			<div class="h-full bg-blue-500" style="width: {subScores.energy}%"></div>
		</div>
	</div>
</div>
