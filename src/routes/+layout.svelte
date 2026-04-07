<script lang="ts">
	import Nav from "$lib/components/Nav.svelte";
	import "../lib/app.css";

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href="/favicons/FRCGames.svg" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link
		rel="preconnect"
		href="https://fonts.gstatic.com"
		crossorigin="anonymous"
	/>
	<link
		href="https://fonts.googleapis.com/css2?family=Outfit:wght@100..900&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<Nav />

{@render children()}

<style>
	:global(body) {
		margin: 0;
		background: #0f172a;
		color: white;
		font-family: "Outfit", sans-serif;
		min-height: 100vh;
	}
</style>
