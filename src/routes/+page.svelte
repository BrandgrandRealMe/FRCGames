<script lang="ts">
    import { games } from "$lib/data/games";
    import * as Icons from "lucide-svelte";

    // Helper to get the correct icon component
    function getIcon(name: string) {
        return (Icons as any)[name];
    }
</script>

<svelte:head>
    <title>FRCGames - The Ultimate FRC Strategy & Deduction Hub</title>
    <meta
        name="description"
        content="Discover premium FRC strategy games. Challenge your knowledge with BluePrint and CrossCheck. Built for the FIRST Robotics Competition community."
    />

    <meta
        property="og:title"
        content="FRCGames - The Ultimate FRC Strategy Hub"
    />
    <meta
        property="og:description"
        content="Challenge your FRC knowledge with our collection of deductive reasoning and strategy games."
    />
    <meta property="og:image" content="/og/home-og.png" />
    <meta name="twitter:image" content="/og/home-og.png" />

    <link rel="icon" href="/favicons/FRCGames.svg" />

    <script type="application/ld+json">
        {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": "FRCGames Hub",
            "description": "A collection of deductive reasoning games for the FIRST Robotics Competition community.",
            "applicationCategory": "GameApplication",
            "operatingSystem": "Web",
            "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
            }
        }
    </script>
</svelte:head>

<main>
    <section class="hero">
        <h1>Welcome to <span>FRCGames</span></h1>
        <p>
            A collection of premium, deductive reasoning games for the FRC
            community.
        </p>
    </section>

    <div class="grid">
        {#each games as game}
            <a
                href={game.href}
                class="game-card {game.status}"
                style="--accent: {game.color}"
            >
                <div class="icon-box">
                    {#if game.isCustomIcon}
                        <img
                            src={game.icon}
                            alt={game.title}
                            width="32"
                            height="32"
                        />
                    {:else}
                        {@const Icon = getIcon(game.icon)}
                        <Icon size={32} />
                    {/if}
                </div>
                <div class="content">
                    <h3>{game.title}</h3>
                    <p>{game.description}</p>
                    {#if game.status === "coming-soon"}
                        <span class="badge">Coming Soon</span>
                    {:else}
                        <span class="play-now">Play Now →</span>
                    {/if}
                </div>
            </a>
        {/each}
    </div>
</main>

<style>
    main {
        max-width: 1200px;
        margin: 0 auto;
        padding: 4rem 1.5rem;
    }

    .hero {
        text-align: center;
        margin-bottom: 4rem;
    }

    h1 {
        font-size: clamp(2.5rem, 8vw, 4.5rem);
        font-weight: 900;
        letter-spacing: -2px;
        margin-bottom: 1rem;
    }

    h1 span {
        color: #3b82f6;
        background: linear-gradient(135deg, #3b82f6 0%, #a855f7 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
    }

    .hero p {
        font-size: 1.25rem;
        opacity: 0.6;
        max-width: 600px;
        margin: 0 auto;
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 2rem;
    }

    .game-card {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: 24px;
        padding: 2rem;
        text-decoration: none;
        color: white;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        position: relative;
        overflow: hidden;
    }

    .game-card::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: radial-gradient(
            circle at top right,
            var(--accent),
            transparent 70%
        );
        opacity: 0;
        transition: opacity 0.3s;
    }

    .game-card:hover {
        transform: translateY(-5px);
        background: rgba(255, 255, 255, 0.06);
        border-color: rgba(255, 255, 255, 0.1);
    }

    .game-card:hover::before {
        opacity: 0.1;
    }

    .icon-box {
        width: 64px;
        height: 64px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--accent);
        z-index: 1;
    }

    .content {
        z-index: 1;
    }

    h3 {
        font-size: 1.5rem;
        margin: 0 0 0.5rem 0;
        font-weight: 800;
    }

    .content p {
        opacity: 0.6;
        font-size: 0.95rem;
        line-height: 1.5;
        margin: 0 0 1.5rem 0;
    }

    .badge {
        display: inline-block;
        padding: 0.4rem 1rem;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 99px;
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
        opacity: 0.6;
    }

    .play-now {
        font-weight: 700;
        color: var(--accent);
        font-size: 0.9rem;
    }

    .game-card.coming-soon {
        cursor: default;
        filter: grayscale(0.5);
        opacity: 0.8;
    }

    .game-card.coming-soon:hover {
        transform: none;
    }
</style>
