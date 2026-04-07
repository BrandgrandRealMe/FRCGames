<script lang="ts">
	import Nav from "$lib/components/Nav.svelte";
	import Footer from "$lib/components/Footer.svelte";
	import "../lib/app.css";

	let { children } = $props();
</script>

<svelte:head>
	<meta
		name="description"
		content="FRCGames: The ultimate hub for FRC strategy and deduction games. Play BluePrint, CrossCheck, and more!"
	/>
	<meta property="og:site_name" content="FRCGames" />
	<meta property="og:type" content="website" />
	<meta name="twitter:card" content="summary_large_image" />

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

<div class="app-container">
	<Nav />

	<div class="content">
		{@render children()}
	</div>

	<Footer />
</div>

<style>
	:global(body) {
		margin: 0;
		background: #0f172a;
		color: white;
		font-family: "Outfit", sans-serif;
	}

	.app-container {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
	}

	.content {
		flex: 1;
	}
</style>
