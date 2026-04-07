import { TBA_API_KEY } from '$env/static/private';

const BASE_URL = 'https://www.thebluealliance.com/api/v3';

// Simple in-memory cache
const cache = new Map<string, { data: any, timestamp: number }>();
const CACHE_TTL = 1000 * 60 * 60 * 24; // 24 hours

export async function tbaRequest(endpoint: string) {
    const now = Date.now();
    const cached = cache.get(endpoint);

    if (cached && (now - cached.timestamp < CACHE_TTL)) {
        return cached.data;
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        headers: {
            'X-TBA-Auth-Key': TBA_API_KEY
        }
    });

    if (!response.ok) {
        throw new Error(`TBA API error: ${response.statusText}`);
    }

    const data = await response.json();
    cache.set(endpoint, { data, timestamp: now });
    return data;
}

export async function getTeam(teamNumber: number) {
    return tbaRequest(`/team/frc${teamNumber}`);
}

export async function getTeamAwards(teamNumber: number) {
    return tbaRequest(`/team/frc${teamNumber}/awards`);
}

export async function getTeamDistricts(teamNumber: number) {
    return tbaRequest(`/team/frc${teamNumber}/districts`);
}

export async function isWorldChamp(teamNumber: number): Promise<boolean> {
    const awards = await getTeamAwards(teamNumber);
    return awards.some((award: any) =>
        (award.award_type === 0 || award.award_type === 1 || award.award_type === 69) && // Impact, Winner, or Chairman's
        (award.event_key.match(/cmptx$|cmpmo$|cmp$/)) // Einstein/Championship finals
    );
}
export async function getDistrictTeams(districtKey: string, year: number = 2024) {
    return tbaRequest(`/district/${year}${districtKey}/teams`);
}

export async function getEventAwards(eventKey: string) {
    return tbaRequest(`/event/${eventKey}/awards`);
}
export async function getAllActiveTeams(year: number = 2024) {
    let allTeams: any[] = [];
    for (let page = 0; page < 25; page++) {
        const teams = await tbaRequest(`/teams/${year}/${page}`);
        if (!teams || teams.length === 0) break;
        allTeams = allTeams.concat(teams);
    }
    return allTeams;
}

export async function getAllTeams() {
    let allTeams: any[] = [];
    for (let page = 0; page < 25; page++) {
        const teams = await tbaRequest(`/teams/${page}`);
        if (!teams || teams.length === 0) break;
        allTeams = allTeams.concat(teams);
    }
    return allTeams;
}

export async function getYearEvents(year: number = 2024) {
    return tbaRequest(`/events/${year}`);
}
