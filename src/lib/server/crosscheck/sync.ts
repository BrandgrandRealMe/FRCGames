import fs from 'node:fs/promises';
import path from 'node:path';
import type { SyncData } from './types';
import { tbaRequest, getDistrictTeams, getEventAwards, getYearEvents, getAllTeams } from '../tba';
import { CRITERIA } from './criteria';

const CACHE_FILE = '.crosscheck_cache.json';
let cachedData: SyncData | null = null;
let isSyncing = false;

export async function getSyncData(): Promise<SyncData> {
    if (cachedData) return cachedData;

    try {
        const content = await fs.readFile(CACHE_FILE, 'utf-8');
        const data = JSON.parse(content);
        // Convert array matching back to Set for runtime performance if needed, 
        // but for now we'll just handle it where used.
        cachedData = {
            ...data,
            districts: Object.fromEntries(
                Object.entries(data.districts).map(([k, v]) => [k, new Set(v as number[])])
            ),
            awards2024: new Set(data.awards2024),
            impactWinners: new Set(data.impactWinners),
            worldChamps: new Set(data.worldChamps)
        };
        console.log(`[CrossCheck] Loaded cache from ${CACHE_FILE} (${cachedData?.teams.length} teams)`);
        return cachedData!;
    } catch (e) {
        console.log("[CrossCheck] No cache found, performing initial partial sync...");
        return await startSync(true); // Partial sync for immediate start
    }
}

export async function startSync(isInitial = false): Promise<SyncData> {
    if (isSyncing) return cachedData || await getSyncData();
    isSyncing = true;

    try {
        console.log(`[CrossCheck] ${isInitial ? 'Initial' : 'Background'} sync starting...`);

        const data: SyncData = cachedData || {
            teams: [],
            teamDetails: {},
            districts: {},
            awards2024: new Set(),
            impactWinners: new Set(),
            worldChamps: new Set(),
            blueBanners: {},
            criteriaMatches: {},
            teamAwardsCache: {},
            lastSync: new Date().toISOString()
        };

        // 1. Initial Phase (Teams/Districts) - Fast
        if (data.teams.length === 0) {
            const page0 = await tbaRequest('/teams/0');
            data.teams = page0.map((t: any) => t.team_number);
            page0.forEach((t: any) => {
                data.teamDetails[t.team_number] = { state: t.state_prov, country: t.country, rookieYear: t.rookie_year };
            });
        }

        const districtCodes = ['fit', 'fim', 'ne', 'ont', 'pnw', 'isr', 'pch', 'chs', 'fma'];
        const districtResults = await Promise.all(districtCodes.map(code => getDistrictTeams(code, 2024).catch(() => [])));
        districtCodes.forEach((code, i) => {
            data.districts[code] = new Set(districtResults[i].map((t: any) => t.team_number));
        });

        // Save early for immediate solvability check in game
        cachedData = data;
        await saveToDisk(data);

        // 2. Background phase (The rest)
        (async () => {
            try {
                // All Teams
                const allTeams = await getAllTeams();
                data.teams = allTeams.map((t: any) => t.team_number);
                allTeams.forEach((t: any) => {
                    data.teamDetails[t.team_number] = { state: t.state_prov, country: t.country, rookieYear: t.rookie_year };
                });

                // Einstein History (Chunked to respect TBA)
                const cmpKeys = ['2024cmptx', '2023cmptx', '2022cmptx', '2019cmptx', '2018cmptx', '2017cmptx', '2016cmp', '2015cmp', '2014cmp', '2013cmp', '2012cmp', '2011cmp', '2010cmp', '2005cmp'];
                for (let i = 0; i < cmpKeys.length; i += 3) {
                    const chunk = cmpKeys.slice(i, i + 3);
                    const results = await Promise.all(chunk.map(key => getEventAwards(key).catch(() => [])));
                    results.flat().forEach(a => {
                        if (a.award_type === 0 || a.award_type === 1 || a.award_type === 69) {
                            a.recipient_list.forEach((r: any) => {
                                const num = r.team_number || (r.team_key ? parseInt(r.team_key.replace('frc', ''), 10) : null);
                                if (num) data.worldChamps.add(num);
                            });
                        }
                    });
                    await new Promise(r => setTimeout(r, 200));
                }

                // 2024 Awards
                const events = await getYearEvents(2024);
                const major = events.filter((e: any) => e.event_type <= 2);
                for (let i = 0; i < major.length; i += 10) {
                    const chunk = major.slice(i, i + 10);
                    const results = await Promise.all(chunk.map((e: any) => getEventAwards(e.key).catch(() => [])));
                    results.flat().forEach(a => {
                        if (a.award_type === 0 || a.award_type === 1 || a.award_type === 69) {
                            a.recipient_list.forEach((r: any) => {
                                const num = r.team_number || (r.team_key ? parseInt(r.team_key.replace('frc', ''), 10) : null);
                                if (!num) return;
                                data.awards2024.add(num);
                                data.blueBanners[num] = (data.blueBanners[num] || 0) + 1;
                                if (a.award_type === 0 || a.award_type === 69) data.impactWinners.add(num);
                            });
                        }
                    });
                }

                // Criteria Matches
                for (const id in CRITERIA) {
                    const matches = [];
                    for (const n of data.teams) {
                        if (await CRITERIA[id].check(n, data)) matches.push(n);
                    }
                    data.criteriaMatches[id] = matches;
                }

                data.lastSync = new Date().toISOString();
                await saveToDisk(data);
                console.log("[CrossCheck] Background deep sync complete.");
            } catch (e) {
                console.error("[CrossCheck] Background sync error:", e);
            } finally {
                isSyncing = false;
            }
        })();

        return data;
    } catch (e) {
        console.error("[CrossCheck] Sync failed:", e);
        isSyncing = false;
        return cachedData || (null as any);
    }
}

async function saveToDisk(data: SyncData) {
    const serializable = {
        ...data,
        districts: Object.fromEntries(
            Object.entries(data.districts).map(([k, v]) => [k, Array.from(v)])
        ),
        awards2024: Array.from(data.awards2024),
        impactWinners: Array.from(data.impactWinners),
        worldChamps: Array.from(data.worldChamps)
    };
    await fs.writeFile(CACHE_FILE, JSON.stringify(serializable, null, 2));
}
