<script lang="ts">
    import { onMount } from "svelte";
    import { fade, scale } from "svelte/transition";
    import Search from "$lib/components/Search.svelte";
    import GridCell from "./GridCell.svelte";

    interface CriterionInfo {
        id: string;
        label: string;
        description: string;
    }

    interface GridData {
        horizontal: CriterionInfo[];
        vertical: CriterionInfo[];
    }

    let grid = $state<GridData | null>(null);
    let cells = $state<Record<string, any>>({});
    let activeCell = $state<{ r: number; c: number } | null>(null);
    let error = $state<string | null>(null);
    let loading = $state(true);

    // Stats
    let cellList = $derived(Object.values(cells));
    let totalFilled = $derived(cellList.length);
    let totalScore = $derived(
        cellList.reduce((acc, cell) => acc + (parseFloat(cell.rarity) || 0), 0),
    );

    async function loadGrid() {
        loading = true;
        error = null;
        try {
            const resp = await fetch("/api/crosscheck/grid");
            if (resp.ok) {
                grid = await resp.json();
            } else {
                error =
                    "The server could not generate a grid. Please try again.";
            }

            // Load saved state
            const today = new Date().toISOString().split("T")[0];
            const saved = localStorage.getItem("crosscheck_state");
            if (saved) {
                const state = JSON.parse(saved);
                if (state.date === today) {
                    cells = state.cells;
                } else {
                    localStorage.removeItem("crosscheck_state");
                }
            }
        } catch (e) {
            error = "Failed to communicate with the server.";
        } finally {
            loading = false;
        }
    }

    onMount(loadGrid);

    $effect(() => {
        if (totalFilled > 0) {
            const today = new Date().toISOString().split("T")[0];
            localStorage.setItem(
                "crosscheck_state",
                JSON.stringify({
                    date: today,
                    cells,
                }),
            );
        }
    });

    async function handleTeamSelect(team: any) {
        if (!activeCell || !grid) return;

        const { r, c } = activeCell;
        const key = `${r}-${c}`;

        // Prevent duplicate teams in the same grid
        if (Object.values(cells).some((cell) => cell.number === team.number)) {
            error = "You already used this team!";
            setTimeout(() => (error = null), 3000);
            return;
        }

        try {
            loading = true;
            const resp = await fetch("/api/crosscheck/validate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    teamNumber: team.number,
                    horizontalId: grid.horizontal[c].id,
                    verticalId: grid.vertical[r].id,
                }),
            });

            const result = await resp.json();

            if (result.isValid) {
                cells = {
                    ...cells,
                    [key]: {
                        ...team,
                        rarity: result.rarity,
                    },
                };
                activeCell = null;
            } else {
                error = "This team doesn't fit the criteria!";
                setTimeout(() => (error = null), 3000);
            }
        } catch (e) {
            error = "Validation failed. Try again.";
        } finally {
            loading = false;
        }
    }

    function shareResults() {
        const today = new Date().toLocaleDateString();
        let text = `CrossCheck ${today}\nScore: ${totalScore.toFixed(1)}\n${totalFilled}/9 Squares\n\n`;

        for (let r = 0; r < 3; r++) {
            let row = "";
            for (let c = 0; c < 3; c++) {
                row += cells[`${r}-${c}`] ? "🟩" : "⬜";
            }
            text += row + "\n";
        }

        navigator.clipboard.writeText(text);
        alert("Results copied to clipboard!");
    }
</script>

<svelte:head>
    <title>CrossCheck - Daily FRC Matrix Puzzle</title>
    <meta
        name="description"
        content="Fill the grid with FRC teams that match the criteria. A challenging daily matrix game for FIRST Robotics Competition fans."
    />

    <meta property="og:title" content="CrossCheck - FRC Matrix Game" />
    <meta
        property="og:description"
        content="Can you fill the matrix? Challenge your FRC team knowledge in this daily grid game."
    />
    <meta property="og:image" content="/og/crosscheck-og.png" />
    <meta name="twitter:image" content="/og/crosscheck-og.png" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />

    <script type="application/ld+json">
        {
            "@context": "https://schema.org",
            "@type": "VideoGame",
            "name": "CrossCheck",
            "description": "A daily matrix game for the FIRST Robotics Competition community.",
            "genre": "Strategy",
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
        <div class="header-content">
            <h1>CrossCheck</h1>
            <p>Find teams that match the criteria for each intersection.</p>
        </div>

        <div class="stats">
            <div class="stat-box">
                <span class="label">Squares</span>
                <span class="value">{totalFilled}/9</span>
            </div>
            <div class="stat-box accent">
                <span class="label">Total Score</span>
                <span class="value">{totalScore.toFixed(1)}</span>
            </div>
        </div>
    </header>

    {#if loading && !grid}
        <div class="loading-state">
            <div class="spinner"></div>
            <p>Aligning the matrix...</p>
        </div>
    {:else if error && !grid}
        <div class="error-state">
            <p>{error}</p>
            <button class="retry-btn" onclick={loadGrid}>Retry</button>
        </div>
    {:else if grid}
        <div class="game-container">
            <div class="grid-wrapper">
                <!-- Vertical Labels (Left) -->
                <div class="vertical-labels">
                    {#each grid.vertical as label}
                        <div
                            class="axis-label vertical"
                            title={label.description}
                        >
                            <span>{label.label}</span>
                            <div class="popover left">{label.description}</div>
                        </div>
                    {/each}
                </div>

                <div class="main-grid">
                    <!-- Horizontal Labels (Top) -->
                    <div class="horizontal-labels">
                        {#each grid.horizontal as label}
                            <div
                                class="axis-label horizontal"
                                title={label.description}
                            >
                                <span>{label.label}</span>
                                <div class="popover">{label.description}</div>
                            </div>
                        {/each}
                    </div>

                    <!-- 3x3 Grid -->
                    <div class="cells">
                        {#each Array(3) as _, r}
                            {#each Array(3) as __, c}
                                <GridCell
                                    team={cells[`${r}-${c}`]}
                                    rowIndex={r}
                                    colIndex={c}
                                    isActive={activeCell?.r === r &&
                                        activeCell?.c === c}
                                    onSelect={() => (activeCell = { r, c })}
                                />
                            {/each}
                        {/each}
                    </div>
                </div>
            </div>

            {#if activeCell}
                <div class="selection-overlay" transition:fade>
                    <div
                        class="overlay-content"
                        in:scale={{ duration: 300, start: 0.9 }}
                    >
                        <h3>Finding team for:</h3>
                        <div class="criteria-summary">
                            <span class="tag"
                                >{grid.vertical[activeCell.r].label}</span
                            >
                            <span class="plus">&</span>
                            <span class="tag"
                                >{grid.horizontal[activeCell.c].label}</span
                            >
                        </div>
                        <Search onSelect={handleTeamSelect} />
                        <button
                            class="cancel"
                            onclick={() => (activeCell = null)}>Cancel</button
                        >
                    </div>
                </div>
            {/if}

            {#if error}
                <div class="error-toast" transition:fade>
                    {error}
                </div>
            {/if}

            {#if totalFilled === 9}
                <div class="completion" transition:fade>
                    <h2>Matrix Complete!</h2>
                    <p>
                        Impressive work. Your final score is <strong
                            >{totalScore.toFixed(1)}</strong
                        >
                    </p>
                    <button class="share-btn" onclick={shareResults}
                        >Share Results</button
                    >
                </div>
            {/if}
        </div>
    {/if}
</main>

<style>
    main {
        max-width: 1000px;
        margin: 0 auto;
        padding: 4rem 1.5rem;
    }

    header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        margin-bottom: 4rem;
        gap: 2rem;
    }

    h1 {
        font-size: clamp(3rem, 10vw, 4rem);
        font-weight: 900;
        margin: 0;
        line-height: 1;
        background: linear-gradient(135deg, #22c55e 0%, #3b82f6 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        letter-spacing: -2px;
    }

    header p {
        opacity: 0.6;
        margin: 0.5rem 0 0 0;
        font-weight: 300;
    }

    .stats {
        display: flex;
        gap: 1rem;
    }

    .stat-box {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.05);
        padding: 0.75rem 1.5rem;
        border-radius: 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    .stat-box.accent {
        background: rgba(34, 197, 94, 0.1);
        border-color: rgba(34, 197, 94, 0.2);
    }

    .stat-box .label {
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 1px;
        font-weight: 800;
        opacity: 0.4;
    }

    .stat-box .value {
        font-size: 1.5rem;
        font-weight: 900;
    }

    .game-container {
        position: relative;
    }

    .grid-wrapper {
        display: flex;
        gap: 1rem;
    }

    .vertical-labels {
        display: grid;
        grid-template-rows: repeat(3, 1fr);
        gap: 1rem;
        margin-top: calc(
            100px + 1rem
        ); /* Match horizontal labels height + gap */
        width: 150px;
    }

    .main-grid {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .horizontal-labels {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
        height: 100px;
    }

    .axis-label {
        background: rgba(255, 255, 255, 0.02);
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
        text-align: center;
        font-weight: 800;
        font-size: 0.9rem;
        color: rgba(255, 255, 255, 0.8);
    }

    .axis-label.vertical {
        height: 100%;
    }

    .cells {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        grid-template-rows: repeat(3, 1fr);
        gap: 1rem;
    }

    .selection-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(15, 23, 42, 0.8);
        backdrop-filter: blur(10px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 1.5rem;
    }

    .overlay-content {
        background: #1e293b;
        border: 1px solid rgba(255, 255, 255, 0.1);
        padding: 3rem;
        border-radius: 32px;
        width: 100%;
        max-width: 600px;
        text-align: center;
        box-shadow: 0 30px 60px rgba(0, 0, 0, 0.5);
    }

    h3 {
        margin: 0 0 1.5rem 0;
        font-size: 1.5rem;
        opacity: 0.6;
        font-weight: 400;
    }

    .criteria-summary {
        display: flex;
        gap: 1rem;
        align-items: center;
        justify-content: center;
        margin-bottom: 2rem;
    }

    .tag {
        background: rgba(34, 197, 94, 0.15);
        color: #4ade80;
        padding: 0.75rem 1.5rem;
        border-radius: 99px;
        font-weight: 900;
        font-size: 1.1rem;
    }

    .plus {
        font-size: 1.5rem;
        opacity: 0.4;
    }

    .cancel {
        margin-top: 2rem;
        background: transparent;
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: white;
        padding: 0.75rem 2rem;
        border-radius: 99px;
        cursor: pointer;
        font-weight: 700;
        transition: all 0.2s;
    }

    .cancel:hover {
        background: rgba(255, 255, 255, 0.05);
        border-color: rgba(255, 255, 255, 0.2);
    }

    .error-toast {
        position: fixed;
        bottom: 2rem;
        left: 50%;
        transform: translateX(-50%);
        background: #ef4444;
        color: white;
        padding: 1rem 2rem;
        border-radius: 99px;
        font-weight: 800;
        box-shadow: 0 10px 30px rgba(239, 68, 68, 0.3);
        z-index: 2000;
    }

    .completion {
        margin-top: 4rem;
        text-align: center;
        padding: 4rem;
        background: rgba(34, 197, 94, 0.05);
        border: 1px solid rgba(34, 197, 94, 0.2);
        border-radius: 32px;
        animation: slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .completion h2 {
        font-size: 3rem;
        margin: 0;
        font-weight: 900;
        color: #22c55e;
    }

    .completion p {
        font-size: 1.25rem;
        opacity: 0.8;
        margin: 1rem 0 2rem 0;
    }

    .share-btn {
        background: #22c55e;
        color: white;
        border: none;
        padding: 1.25rem 3rem;
        border-radius: 99px;
        font-size: 1.2rem;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 10px 30px rgba(34, 197, 94, 0.3);
        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .share-btn:hover {
        transform: translateY(-3px);
        background: #16a34a;
        box-shadow: 0 15px 40px rgba(34, 197, 94, 0.4);
    }

    .loading-state,
    .error-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 6rem;
        background: rgba(255, 255, 255, 0.02);
        border: 1px dashed rgba(255, 255, 255, 0.1);
        border-radius: 32px;
        text-align: center;
        gap: 1.5rem;
    }

    .spinner {
        width: 40px;
        height: 40px;
        border: 3px solid rgba(255, 255, 255, 0.1);
        border-top-color: #22c55e;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }

    .retry-btn {
        background: rgba(255, 255, 255, 0.1);
        color: white;
        border: 1px solid rgba(255, 255, 255, 0.2);
        padding: 0.75rem 2rem;
        border-radius: 99px;
        cursor: pointer;
        font-weight: 700;
    }

    .axis-label {
        position: relative;
    }

    .popover {
        position: absolute;
        bottom: calc(100% + 10px);
        left: 50%;
        transform: translateX(-50%) translateY(10px);
        background: #1e293b;
        border: 1px solid rgba(255, 255, 255, 0.1);
        padding: 0.75rem 1rem;
        border-radius: 8px;
        font-size: 0.75rem;
        font-weight: 400;
        width: 180px;
        pointer-events: none;
        opacity: 0;
        transition: all 0.2s;
        z-index: 10;
        box-shadow: 0 10px 20px rgba(0, 0, 0, 0.4);
    }

    .popover.left {
        left: calc(100% + 10px);
        top: 50%;
        bottom: auto;
        transform: translateX(-10px) translateY(-50%);
    }

    .axis-label:hover .popover {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
    }

    .axis-label.vertical:hover .popover.left {
        transform: translateX(0) translateY(-50%);
    }

    @keyframes spin {
        to {
            transform: rotate(360deg);
        }
    }

    @media (max-width: 768px) {
        header {
            flex-direction: column;
            align-items: center;
            text-align: center;
            margin-bottom: 2rem;
        }

        .vertical-labels {
            width: 70px;
            font-size: 0.6rem;
            margin-top: calc(60px + 1rem);
            gap: 0.5rem;
        }

        .horizontal-labels {
            height: 60px;
            gap: 0.5rem;
        }

        .axis-label {
            font-size: 0.65rem;
            padding: 0.4rem;
            line-height: 1.1;
        }

        .cells {
            gap: 0.5rem;
        }

        .tag {
            padding: 0.5rem 1rem;
            font-size: 0.9rem;
        }
    }
</style>
