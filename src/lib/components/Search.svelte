<script lang="ts">
    let { onSelect } = $props<{
        onSelect: (team: { number: number; nickname: string }) => void;
    }>();
    let query = $state("");
    let results = $state<{ number: number; nickname: string }[]>([]);
    let loading = $state(false);
    let showResults = $state(false);

    async function handleInput(e: Event) {
        const target = e.target as HTMLInputElement;
        query = target.value;
        if (query.length < 2) {
            results = [];
            return;
        }

        loading = true;
        try {
            const resp = await fetch(`/api/search?q=${query}`);
            if (resp.ok) {
                results = await resp.json();
                showResults = true;
            }
        } finally {
            loading = false;
        }
    }

    function selectTeam(team: { number: number; nickname: string }) {
        onSelect(team);
        query = "";
        results = [];
        showResults = false;
    }
</script>

<div class="search-container">
    <input
        type="text"
        placeholder="Enter team number or name..."
        value={query}
        oninput={handleInput}
        onfocus={() => (showResults = true)}
    />
    {#if loading}
        <div class="loading-spinner"></div>
    {/if}
    {#if showResults && results.length > 0}
        <ul class="results-list">
            {#each results as team}
                <li>
                    <button onclick={() => selectTeam(team)}>
                        <span class="team-number">#{team.number}</span>
                        <span class="team-nickname">{team.nickname}</span>
                    </button>
                </li>
            {/each}
        </ul>
    {/if}
</div>

<style>
    .search-container {
        position: relative;
        width: 100%;
        max-width: 500px;
        margin: 1rem auto;
    }

    input {
        width: 100%;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: rgba(255, 255, 255, 0.05);
        backdrop-filter: blur(10px);
        color: white;
        font-size: 1.1rem;
        outline: none;
        transition: all 0.2s;
    }

    input:focus {
        border-color: #3b82f6;
        box-shadow: 0 0 20px rgba(59, 130, 246, 0.3);
    }

    .loading-spinner {
        position: absolute;
        right: 1rem;
        top: 50%;
        transform: translateY(-50%);
        width: 20px;
        height: 20px;
        border: 2px solid rgba(255, 255, 255, 0.1);
        border-top-color: #3b82f6;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
        to {
            transform: translateY(-50%) rotate(360deg);
        }
    }

    .results-list {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: rgba(15, 23, 42, 0.95);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        margin-top: 0.5rem;
        padding: 0.5rem;
        list-style: none;
        z-index: 100;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    }

    button {
        width: 100%;
        padding: 0.8rem 1rem;
        background: transparent;
        border: none;
        color: white;
        text-align: left;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 1rem;
        border-radius: 8px;
        transition: background 0.2s;
    }

    button:hover {
        background: rgba(255, 255, 255, 0.1);
    }

    .team-number {
        font-weight: bold;
        color: #3b82f6;
        min-width: 60px;
    }

    .team-nickname {
        opacity: 0.8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
</style>
