<script lang="ts">
    import { fade, scale } from "svelte/transition";

    let { team, rowIndex, colIndex, isActive, onSelect } = $props<{
        team: any;
        rowIndex: number;
        colIndex: number;
        isActive: boolean;
        onSelect: (indices: { rowIndex: number; colIndex: number }) => void;
    }>();

    function handleClick() {
        if (!team) {
            onSelect({ rowIndex, colIndex });
        }
    }
</script>

<button
    class="grid-cell"
    class:active={isActive}
    class:filled={!!team}
    onclick={handleClick}
    disabled={!!team}
>
    {#if team}
        <div class="team-info" in:scale={{ duration: 400, start: 0.9 }}>
            <span class="number">{team.number}</span>
            <span class="nickname" title={team.nickname}>{team.nickname}</span>
            <div class="rarity">
                <span>Rarity: {team.rarity}</span>
            </div>
        </div>
    {:else}
        <div class="plus">+</div>
    {/if}
</button>

<style>
    .grid-cell {
        aspect-ratio: 1;
        background: rgba(255, 255, 255, 0.03);
        border: 1px dashed rgba(255, 255, 255, 0.1);
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        position: relative;
        padding: 0.5rem;
        overflow: hidden;
    }

    .grid-cell:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.2);
        transform: translateY(-2px);
    }

    .grid-cell.active {
        background: rgba(34, 197, 94, 0.1);
        border-color: #22c55e;
        border-style: solid;
        box-shadow: 0 0 20px rgba(34, 197, 94, 0.2);
        animation: pulse 2s infinite;
    }

    @keyframes pulse {
        0% {
            box-shadow: 0 0 0px rgba(34, 197, 94, 0);
        }
        50% {
            box-shadow: 0 0 20px rgba(34, 197, 94, 0.4);
        }
        100% {
            box-shadow: 0 0 0px rgba(34, 197, 94, 0);
        }
    }

    .grid-cell.filled {
        background: rgba(255, 255, 255, 0.05);
        border-style: solid;
        border-color: rgba(255, 255, 255, 0.1);
        cursor: default;
    }

    .plus {
        font-size: 2rem;
        font-weight: 200;
        opacity: 0.2;
        transition: opacity 0.2s;
    }

    .grid-cell:hover .plus {
        opacity: 0.5;
    }

    .team-info {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        width: 100%;
        height: 100%;
    }

    .number {
        font-size: clamp(1.2rem, 4vw, 2rem);
        font-weight: 900;
        color: #22c55e;
        line-height: 1;
    }

    .nickname {
        font-size: 0.7rem;
        opacity: 0.6;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
        margin-top: 0.2rem;
    }

    .rarity {
        margin-top: 0.5rem;
        font-size: 0.6rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 1px;
        background: rgba(34, 197, 94, 0.15);
        color: #4ade80;
        padding: 0.2rem 0.5rem;
        border-radius: 99px;
    }
</style>
