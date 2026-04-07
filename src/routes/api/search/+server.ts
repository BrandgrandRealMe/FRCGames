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
            const { getAllTeams } = await import('$lib/server/tba');
            cachedTeams = await getAllTeams();
            lastFetch = now;
        } catch (e) {
            console.error('Error pre-fetching teams:', e);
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
