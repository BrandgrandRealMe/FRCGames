import { tbaRequest } from '$lib/server/tba';
import { json } from '@sveltejs/kit';

let cachedTeams: any[] = [];
let lastFetch = 0;
const REFRESH_INTERVAL = 1000 * 60 * 60 * 24; // 24 hours

export async function GET({ url }) {
    const query = url.searchParams.get('q')?.toLowerCase() || '';
    if (query.length < 2) return json([]);

    const now = Date.now();
    if (cachedTeams.length === 0 || now - lastFetch > REFRESH_INTERVAL) {
        try {
            // Fetch first 4 pages of teams (2000 teams) for a broad search
            // In production, you'd fetch all 20+ pages once or use a DB.
            const pages = await Promise.all([
                tbaRequest('/teams/0'),
                tbaRequest('/teams/1'),
                tbaRequest('/teams/2'),
                tbaRequest('/teams/3')
            ]);
            cachedTeams = pages.flat();
            lastFetch = now;
        } catch (e) {
            console.error('Error pre-fetching teams:', e);
            // Fallback to empty or limited results if TBA is down
        }
    }

    const filtered = cachedTeams
        .filter(team =>
            team.team_number.toString().includes(query) ||
            (team.nickname && team.nickname.toLowerCase().includes(query))
        )
        .slice(0, 10)
        .map(team => ({
            number: team.team_number,
            nickname: team.nickname
        }));

    return json(filtered);
}
