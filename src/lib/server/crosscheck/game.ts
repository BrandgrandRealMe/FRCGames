import seedrandom from 'seedrandom';
import type { Grid, SyncData } from './types';
import { CRITERIA, CRITERIA_GROUPS, GROUP_MAP } from './criteria';
import { getSyncData, startSync } from './sync';
import { getTeam } from '../tba';

let dailyGridCache: { date: string; grid: Grid } | null = null;

export async function generateDailyGrid(): Promise<Grid> {
    const today = new Date().toISOString().split('T')[0];
    if (dailyGridCache && dailyGridCache.date === today) return dailyGridCache.grid;

    const syncData = await getSyncData();

    // Ensure sync is triggered if it's a new day
    if (syncData.lastSync.split('T')[0] !== today) {
        startSync(); // Background sync for tomorrow/later
    }

    let attempts = 0;
    while (attempts < 50) {
        attempts++;
        const rng = seedrandom(today + (attempts > 1 ? `_attempt_${attempts}` : ''));

        const hList = CRITERIA_GROUPS.HORIZONTAL.map(cat => {
            const pool = GROUP_MAP[cat];
            return CRITERIA[pool[Math.floor(rng() * pool.length)]];
        });
        const vList = CRITERIA_GROUPS.VERTICAL.map(cat => {
            const pool = GROUP_MAP[cat];
            return CRITERIA[pool[Math.floor(rng() * pool.length)]];
        });

        // Solvability check
        let allSolvable = true;
        for (const v of vList) {
            for (const h of hList) {
                const vMatches = syncData.criteriaMatches[v.id] || [];
                const hMatches = syncData.criteriaMatches[h.id] || [];

                // Very fast check: intersection size
                const hSet = new Set(hMatches);
                let count = 0;
                for (const m of vMatches) {
                    if (hSet.has(m)) count++;
                    if (count >= 5) break;
                }

                if (count < 5) {
                    allSolvable = false;
                    break;
                }
            }
            if (!allSolvable) break;
        }

        if (allSolvable) {
            const grid = { horizontal: hList, vertical: vList };
            dailyGridCache = { date: today, grid };
            return grid;
        }
    }

    // Fallback if no solvable grid found (should be rare with 50 attempts)
    const fallbackIds = Object.keys(CRITERIA).sort(() => seedrandom(today)() - 0.5);
    const fallbackGrid = {
        horizontal: fallbackIds.slice(0, 3).map(id => CRITERIA[id]),
        vertical: fallbackIds.slice(3, 6).map(id => CRITERIA[id])
    };
    return fallbackGrid;
}

export async function validateGuess(teamNumber: number, horizontalId: string, verticalId: string) {
    const hCrit = CRITERIA[horizontalId];
    const vCrit = CRITERIA[verticalId];
    if (!hCrit || !vCrit) return { isValid: false, rarity: 0 };

    const syncData = await getSyncData();
    const [hMatch, vMatch] = await Promise.all([
        hCrit.check(teamNumber, syncData, true),
        vCrit.check(teamNumber, syncData, true)
    ]);

    const isValid = hMatch && vMatch;
    let rarity: string | number = 0;
    if (isValid) {
        const team = await getTeam(teamNumber);
        let score = 50 + (teamNumber / 100); // Higher numbers are rarer
        if (team.rookie_year < 2005) score -= 15;
        if (team.rookie_year > 2018) score += 10;
        rarity = Math.max(1, Math.min(99, score)).toFixed(1);
    }

    return { isValid, rarity };
}
