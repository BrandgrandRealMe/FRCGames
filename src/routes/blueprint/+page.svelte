<script lang="ts">
    import Search from "$lib/components/Search.svelte";
    import GuessRow from "$lib/components/GuessRow.svelte";
    import { enhance } from "$app/forms";
    import { onMount } from "svelte";

    let { data, form } = $props<{ data: any; form: any }>();

    let guesses = $state<any[]>([]);
    let gameStatus = $state<"playing" | "won" | "lost">("playing");
    let maxGuesses = 6;
    let timeLeft = $state("");
    let shareMessage = $state("");

    // Daily Reset Countdown
    $effect(() => {
        const updateTimer = () => {
            const now = new Date();
            const tomorrow = new Date(now);
            tomorrow.setHours(24, 0, 0, 0);
            const diff = tomorrow.getTime() - now.getTime();

            const h = Math.floor(diff / (1000 * 60 * 60));
            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const s = Math.floor((diff % (1000 * 60)) / 1000);

            timeLeft = `${h}h ${m}m ${s}s`;
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
    });

    // Persistence: Load on mount
    onMount(() => {
        const today = new Date().toISOString().split("T")[0];
        const saved = localStorage.getItem("blueprint_state");
        if (saved) {
            const state = JSON.parse(saved);
            if (state.date === today) {
                guesses = state.guesses;
                gameStatus = state.status;
            } else {
                localStorage.removeItem("blueprint_state");
            }
        }
    });

    // Persistence: Save on change
    $effect(() => {
        const today = new Date().toISOString().split("T")[0];
        localStorage.setItem(
            "blueprint_state",
            JSON.stringify({
                date: today,
                guesses,
                status: gameStatus,
            }),
        );
    });

    // Update guesses when form action returns
    $effect(() => {
        if (form?.success) {
            if (!guesses.some((g) => g.number === form.guess.number)) {
                guesses = [form.guess, ...guesses];

                if (form.isCorrect) {
                    gameStatus = "won";
                } else if (guesses.length >= maxGuesses) {
                    gameStatus = "lost";
                }
            }
        }
    });

    function shareResults() {
        const today = new Date().toLocaleDateString();
        let text = `BluePrint ${today}\n${guesses.length}/${maxGuesses}\n\n`;

        // Reverse to show in chronological order for sharing
        const displayGuesses = [...guesses].reverse();

        displayGuesses.forEach((g) => {
            const row = [
                g.number === data.mystery.number ? "🟩" : "⬛",
                g.state_prov === data.mystery.state_prov ? "🟩" : "⬛",
                g.district === data.mystery.district ? "🟩" : "⬛",
                g.rookie_year === data.mystery.rookie_year
                    ? "🟩"
                    : Math.abs(g.rookie_year - data.mystery.rookie_year) <= 2
                      ? "🟨"
                      : "⬛",
                g.world_champ === data.mystery.world_champ ? "🟩" : "⬛",
            ];
            text += row.join("") + "\n";
        });

        navigator.clipboard.writeText(text);
        shareMessage = "Results copied to clipboard!";
        setTimeout(() => (shareMessage = ""), 3000);
    }
</script>

<svelte:head>
    <title>BluePrint - Daily FRC Team Deduction Game</title>
    <meta
        name="description"
        content="Can you identify the mystery team? Use technical data to solve the daily FRC BluePrint. A Wordle-inspired game for FIRST Robotics Competition."
    />

    <meta property="og:title" content="BluePrint - FRC Team Deduction Game" />
    <meta
        property="og:description"
        content="Use your FRC knowledge to solve the daily mystery team puzzle."
    />
    <meta property="og:image" content="/og/blueprint-og.png" />
    <meta name="twitter:image" content="/og/blueprint-og.png" />

    <link rel="icon" href="/favicons/blueprint.svg" />

    <script type="application/ld+json">
        {
            "@context": "https://schema.org",
            "@type": "VideoGame",
            "name": "BluePrint",
            "description": "A daily deductive reasoning game for the FIRST Robotics Competition.",
            "genre": "Puzzle",
            "gamePlatform": "Web Browser",
            "author": {
                "@type": "Organization",
                "name": "FRCGames"
            }
        }
    </script>
</svelte:head>

<main>
    <header>
        <h1>BluePrint</h1>
        <p class="subtitle">
            Identify the mystery FRC team using competitive data.
        </p>
        <div class="countdown-container">
            <div class="countdown">Next team in: {timeLeft}</div>
        </div>
    </header>

    {#if gameStatus === "playing"}
        <div class="search-section">
            <form method="POST" action="?/guess" use:enhance>
                <Search
                    onSelect={(team) => {
                        const input = document.querySelector(
                            'input[name="teamNumber"]',
                        ) as HTMLInputElement;
                        input.value = team.number.toString();
                        input.form?.requestSubmit();
                    }}
                />
                <input type="hidden" name="teamNumber" />
            </form>
            <p class="guesses-left">
                {maxGuesses - guesses.length} guesses remaining
            </p>
        </div>
    {:else}
        <div class="game-over {gameStatus}">
            <h2>{gameStatus === "won" ? "Magnificent!" : "Game Over"}</h2>
            <p>
                {gameStatus === "won"
                    ? "You found the blueprint."
                    : "Better luck tomorrow!"}
            </p>
            <div class="actions">
                <button class="share-btn" onclick={shareResults}>
                    {shareMessage || "Share Results"}
                </button>
            </div>
        </div>
    {/if}

    <div class="board">
        <div class="headers">
            <span>Team</span>
            <span>State</span>
            <span>District</span>
            <span>Rookie</span>
            <span>Champ</span>
        </div>
        <div class="rows">
            {#each guesses as guess}
                <GuessRow {guess} mystery={data.mystery} />
            {/each}

            {#each Array(maxGuesses - guesses.length) as _, i}
                <div class="empty-row" style="animation-delay: {i * 0.1}s">
                    {#each Array(5) as _}
                        <div class="empty-cell"></div>
                    {/each}
                </div>
            {/each}
        </div>
    </div>
</main>

<style>
    :global(*) {
        box-sizing: border-box;
    }

    :global(body) {
        margin: 0;
        background: #0f172a;
        color: white;
        font-family: "Outfit", "Inter", system-ui, sans-serif;
        min-height: 100vh;
        overflow-x: hidden;
    }

    main {
        max-width: 1000px;
        margin: 0 auto;
        padding: 4rem 1.5rem;
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;
    }

    header {
        text-align: center;
        margin-bottom: clamp(1.5rem, 5vh, 4rem);
        width: 100%;
    }

    h1 {
        font-size: clamp(3rem, 15vw, 6rem);
        margin: 0;
        background: linear-gradient(135deg, #3b82f6 0%, #a855f7 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        letter-spacing: -0.05em;
        font-weight: 900;
        text-transform: uppercase;
        filter: drop-shadow(0 10px 20px rgba(59, 130, 246, 0.3));
    }

    .subtitle {
        opacity: 0.6;
        font-size: clamp(0.9rem, 4vw, 1.25rem);
        margin: 0.8rem auto 0;
        font-weight: 300;
        max-width: 600px;
        line-height: 1.4;
    }

    .countdown-container {
        margin-top: 1.5rem;
        display: flex;
        justify-content: center;
    }

    .countdown {
        font-family: monospace;
        font-size: clamp(0.7rem, 2vw, 0.9rem);
        color: #3b82f6;
        letter-spacing: 2px;
        background: rgba(59, 130, 246, 0.1);
        padding: 0.6rem 1.5rem;
        border-radius: 99px;
        border: 1px solid rgba(59, 130, 246, 0.2);
        display: inline-block;
    }

    .search-section {
        width: 100%;
        max-width: 600px;
        margin-bottom: clamp(2rem, 8vh, 5rem);
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    .guesses-left {
        font-size: 0.8rem;
        opacity: 0.4;
        margin-top: 1.5rem;
        text-transform: uppercase;
        letter-spacing: 2px;
        font-weight: 700;
    }

    .game-over {
        text-align: center;
        margin-bottom: 4rem;
        padding: clamp(2rem, 5vw, 3rem);
        border-radius: 32px;
        background: rgba(255, 255, 255, 0.03);
        backdrop-filter: blur(40px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        animation: slideDown 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
        width: 100%;
        max-width: 600px;
    }

    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .game-over h2 {
        font-size: clamp(2rem, 8vw, 3rem);
        margin: 0;
        font-weight: 800;
    }

    .actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
        margin-top: 2rem;
        flex-wrap: wrap;
    }

    .game-over button {
        padding: 1rem 2rem;
        border: none;
        border-radius: 99px;
        color: white;
        font-weight: 800;
        font-size: 1rem;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .share-btn {
        background: #22c55e;
        box-shadow: 0 10px 20px rgba(34, 197, 94, 0.3);
    }

    .share-btn:hover {
        background: #16a34a;
        transform: translateY(-2px);
    }

    .reset-btn {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.1) !important;
    }

    .reset-btn:hover {
        background: rgba(255, 255, 255, 0.2);
        transform: translateY(-2px);
    }

    .board {
        width: 100%;
        max-width: 900px;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .headers {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 0.5rem;
        text-align: center;
        font-size: clamp(0.6rem, 2.5vw, 0.85rem);
        font-weight: 800;
        text-transform: uppercase;
        opacity: 0.5;
        letter-spacing: clamp(1px, 2vw, 3px);
        margin-bottom: 0.5rem;
    }

    .empty-row {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 0.5rem;
        margin-bottom: 0.5rem;
        width: 100%;
    }

    .empty-cell {
        height: clamp(60px, 15vw, 90px);
        border-radius: clamp(8px, 2vw, 16px);
        background: rgba(255, 255, 255, 0.02);
        border: 1px dashed rgba(255, 255, 255, 0.05);
    }

    @media (max-width: 640px) {
        main {
            padding: 2rem 0.75rem;
        }

        .board {
            gap: 0.4rem;
        }

        .headers {
            gap: 0.4rem;
            letter-spacing: 1px;
        }

        .empty-row {
            gap: 0.4rem;
            margin-bottom: 0.4rem;
        }
    }
</style>
