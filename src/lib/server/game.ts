import { getTeam, getTeamDistricts, isWorldChamp, tbaRequest } from './tba';
import seedrandom from 'seedrandom';

export interface TeamData {
    number: number;
    nickname: string;
    state_prov: string;
    district: string;
    rookie_year: number;
    world_champ: boolean;
}

export async function getTeamInfo(teamNumber: number): Promise<TeamData> {
    const team = await getTeam(teamNumber);
    const districts = await getTeamDistricts(teamNumber);
    const worldChamp = await isWorldChamp(teamNumber);

    return {
        number: team.team_number,
        nickname: team.nickname,
        state_prov: team.state_prov || 'N/A',
        district: districts.length > 0 ? districts[0].abbreviation.toUpperCase() : 'Regional',
        rookie_year: team.rookie_year,
        world_champ: worldChamp
    };
}

export async function getDailyMysteryTeam(): Promise<TeamData> {
    const today = new Date().toISOString().split('T')[0];
    const rng = seedrandom(today);

    // Fetch all teams from 2024 to pick a mystery team from (active teams)
    const activeTeams = await tbaRequest('/teams/2024/0'); // First page of 2024 teams (500 teams)

    const teamIndex = Math.floor(rng() * activeTeams.length);
    const selectedTeam = activeTeams[teamIndex];

    return getTeamInfo(selectedTeam.team_number);
}

export function compareTeams(guess: TeamData, mystery: TeamData) {
    return {
        number: guess.number === mystery.number,
        state_prov: guess.state_prov === mystery.state_prov,
        district: guess.district === mystery.district,
        rookie_year: {
            match: guess.rookie_year === mystery.rookie_year,
            direction: guess.rookie_year < mystery.rookie_year ? 'higher' : 'lower'
        },
        world_champ: guess.world_champ === mystery.world_champ
    };
}
