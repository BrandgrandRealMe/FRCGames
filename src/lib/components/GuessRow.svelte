<script lang="ts">
    import {
        ArrowUp,
        ArrowDown,
        Trophy,
        MapPin,
        Calendar,
        Briefcase,
    } from "lucide-svelte";

    let { guess, mystery } = $props<{
        guess: any;
        mystery: any;
    }>();

    function getStatus(field: string) {
        if (guess[field] === mystery[field]) return "correct";
        return "incorrect";
    }

    function getRookieStatus() {
        if (guess.rookie_year === mystery.rookie_year) return "correct";
        return "partial";
    }
</script>

<div class="guess-row">
    <!-- Team (Clue) -->
    <div class="cell {getStatus('number')}">
        <span class="label">#{guess.number}</span>
        <span class="nickname">{guess.nickname}</span>
    </div>

    <!-- State/Prov -->
    <div class="cell {getStatus('state_prov')}">
        <MapPin size={16} />
        <span>{guess.state_prov}</span>
    </div>

    <!-- District -->
    <div class="cell {getStatus('district')}">
        <Briefcase size={16} />
        <span>{guess.district}</span>
    </div>

    <!-- Rookie Year -->
    <div class="cell {getRookieStatus()}">
        <Calendar size={16} />
        <span>{guess.rookie_year}</span>
        {#if guess.rookie_year < mystery.rookie_year}
            <ArrowUp size={14} class="arrow" />
        {:else if guess.rookie_year > mystery.rookie_year}
            <ArrowDown size={14} class="arrow" />
        {/if}
    </div>

    <!-- World Champ -->
    <div class="cell {getStatus('world_champ')}">
        <Trophy size={16} />
        <span>{guess.world_champ ? "Yes" : "No"}</span>
    </div>
</div>

<style>
    .guess-row {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 0.5rem;
        margin-bottom: 0.5rem;
        width: 100%;
        max-width: 900px;
        margin-inline: auto;
    }

    .cell {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: clamp(0.5rem, 2vw, 1rem);
        border-radius: clamp(8px, 2vw, 12px);
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: white;
        font-weight: 500;
        text-align: center;
        min-height: clamp(60px, 15vw, 90px);
        transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        animation: reveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        opacity: 0;
    }

    @keyframes reveal {
        from {
            transform: translateY(10px) scale(0.95);
            opacity: 0;
        }
        to {
            transform: translateY(0) scale(1);
            opacity: 1;
        }
    }

    .cell.correct {
        background: #22c55e;
        border-color: #4ade80;
        box-shadow: 0 0 20px rgba(34, 197, 94, 0.2);
    }

    .cell.partial {
        background: #eab308;
        border-color: #fde047;
        box-shadow: 0 0 20px rgba(234, 179, 8, 0.2);
    }

    .cell.incorrect {
        background: rgba(15, 23, 42, 0.3);
    }

    .label {
        font-size: clamp(0.8rem, 4vw, 1.2rem);
        font-weight: 800;
        margin-bottom: 0.1rem;
    }

    .nickname {
        font-size: clamp(0.5rem, 1.8vw, 0.75rem);
        opacity: 0.6;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
    }

    .arrow {
        margin-top: 0.2rem;
        width: clamp(10px, 3vw, 14px);
        height: clamp(10px, 3vw, 14px);
    }

    @media (max-width: 640px) {
        .guess-row {
            gap: 0.3rem;
            margin-bottom: 0.3rem;
        }

        .cell :global(svg) {
            width: 12px;
            height: 12px;
            margin-bottom: 2px;
        }
    }
</style>
