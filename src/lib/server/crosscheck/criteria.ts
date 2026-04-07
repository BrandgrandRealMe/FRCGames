import type { Criterion } from './types';
import { getTeamAwards } from '../tba';

async function getTeamAwardsCached(teamNumber: number, syncData: any) {
    if (!syncData) return [];
    if (syncData.teamAwardsCache[teamNumber]) return syncData.teamAwardsCache[teamNumber];
    try {
        const awards = await getTeamAwards(teamNumber);
        syncData.teamAwardsCache[teamNumber] = awards || [];
        return syncData.teamAwardsCache[teamNumber];
    } catch (e) {
        return [];
    }
}

export const CRITERIA: Record<string, Criterion> = {
    // LOCATION
    'california': { id: 'california', label: 'California', description: 'Team from California, USA', check: (n, sync) => sync?.teamDetails[n]?.state === 'California' },
    'michigan': { id: 'michigan', label: 'Michigan', description: 'Team from Michigan, USA', check: (n, sync) => sync?.teamDetails[n]?.state === 'Michigan' },
    'texas': { id: 'texas', label: 'Texas', description: 'Team from Texas, USA', check: (n, sync) => sync?.teamDetails[n]?.state === 'Texas' },
    'canada': { id: 'canada', label: 'Canada', description: 'Team from Canada', check: (n, sync) => sync?.teamDetails[n]?.country === 'Canada' },
    'international': {
        id: 'international', label: 'Outside USA/Canada', description: 'Team from outside USA/Canada', check: (n, sync) => {
            const t = sync?.teamDetails[n];
            return t && t.country !== 'USA' && t.country !== 'Canada' && t.country !== undefined;
        }
    },

    // DISTRICTS
    'district_fit': { id: 'district_fit', label: 'District: FIT', description: 'FIRST In Texas', check: (n, sync) => sync?.districts['fit']?.has(n) ?? false },
    'district_fim': { id: 'district_fim', label: 'District: FIM', description: 'FIRST In Michigan', check: (n, sync) => sync?.districts['fim']?.has(n) ?? false },
    'district_ne': { id: 'district_ne', label: 'District: NE', description: 'New England', check: (n, sync) => sync?.districts['ne']?.has(n) ?? false },
    'district_ont': { id: 'district_ont', label: 'District: ONT', description: 'Ontario', check: (n, sync) => sync?.districts['ont']?.has(n) ?? false },
    'district_pnw': { id: 'district_pnw', label: 'District: PNW', description: 'Pacific Northwest', check: (n, sync) => sync?.districts['pnw']?.has(n) ?? false },

    // STATS
    'vintage': { id: 'vintage', label: 'Rookie Year < 2000', description: 'Pre-2000 Team', check: (n, sync) => (sync?.teamDetails[n]?.rookieYear ?? 9999) < 2000 },
    'classic': { id: 'classic', label: 'Rookie Year < 2010', description: 'Pre-2010 Team', check: (n, sync) => (sync?.teamDetails[n]?.rookieYear ?? 9999) < 2010 },
    'youth': { id: 'youth', label: 'Rookie Year > 2018', description: 'Post-2018 Team', check: (n, sync) => (sync?.teamDetails[n]?.rookieYear ?? 0) > 2018 },
    'legacy': { id: 'legacy', label: 'Team # < 1000', description: 'Triple Digits or less', check: (n) => n < 1000 },
    'powerhouse': { id: 'powerhouse', label: 'Team # < 500', description: 'The Originals', check: (n) => n < 500 },
    'modern': { id: 'modern', label: 'Team # > 5000', description: 'Teams numbered 5000+', check: (n) => n > 5000 },

    // PERFORMANCE
    'blue_banner': {
        id: 'blue_banner', label: 'Has a Blue Banner', description: 'Winner or Impact Award',
        check: async (n, sync, isVal) => {
            if ((sync?.blueBanners[n] ?? 0) > 0) return true;
            if (!isVal) return sync?.worldChamps.has(n) ?? false;
            const awards = await getTeamAwardsCached(n, sync);
            return awards.some((a: any) => a.award_type === 0 || a.award_type === 1 || a.award_type === 69);
        }
    },
    'world_champ': { id: 'world_champ', label: 'World Champion', description: 'Won Einstein or Impact at Champs', check: (n, sync) => sync?.worldChamps.has(n) ?? false },
    'won_2024': { id: 'won_2024', label: 'Won Event in 2024', description: 'Blue Banner in 2024', check: (n, sync) => sync?.awards2024.has(n) ?? false },
    'has_impact': {
        id: 'has_impact', label: 'Has Won Impact', description: 'Impact Award winner',
        check: async (n, sync, isVal) => {
            if (sync?.impactWinners.has(n)) return true;
            if (!isVal) return false; // Hard to guess impact without history
            const awards = await getTeamAwardsCached(n, sync);
            return awards.some((a: any) => a.award_type === 0 || a.award_type === 69);
        }
    },
    'multi_winner': {
        id: 'multi_winner', label: '5+ Blue Banners', description: 'High performing consistent winner',
        check: async (n, sync, isVal) => {
            if (!isVal) return (sync?.blueBanners[n] ?? 0) >= 3 || sync?.worldChamps.has(n);
            const awards = await getTeamAwardsCached(n, sync);
            const banners = awards.filter((a: any) => a.award_type === 0 || a.award_type === 1 || a.award_type === 69);
            return banners.length >= 5;
        }
    },
};

export const CRITERIA_GROUPS = {
    HORIZONTAL: ['LOCATION', 'STATS', 'PERFORMANCE'],
    VERTICAL: ['LOCATION', 'STATS', 'PERFORMANCE']
};

export const GROUP_MAP: Record<string, string[]> = {
    'LOCATION': ['california', 'michigan', 'texas', 'canada', 'international', 'district_fit', 'district_fim', 'district_ne', 'district_ont', 'district_pnw'],
    'STATS': ['vintage', 'classic', 'youth', 'legacy', 'powerhouse', 'modern'],
    'PERFORMANCE': ['blue_banner', 'world_champ', 'won_2024', 'has_impact', 'multi_winner']
};
