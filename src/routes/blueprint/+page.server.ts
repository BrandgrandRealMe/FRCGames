import { getDailyMysteryTeam, getTeamInfo } from '$lib/server/game';
import { fail } from '@sveltejs/kit';

export async function load() {
    const mysteryTeam = await getDailyMysteryTeam();

    // We only send the necessary clues to the client for comparison, 
    // but we don't send the number or nickname yet!
    return {
        mystery: {
            state_prov: mysteryTeam.state_prov,
            district: mysteryTeam.district,
            rookie_year: mysteryTeam.rookie_year,
            color: mysteryTeam.color,
            world_champ: mysteryTeam.world_champ
        }
    };
}

export const actions = {
    guess: async ({ request }) => {
        const data = await request.formData();
        const teamNumber = Number(data.get('teamNumber'));

        if (!teamNumber) return fail(400, { message: 'Invalid team number' });

        try {
            const teamInfo = await getTeamInfo(teamNumber);
            const mysteryTeam = await getDailyMysteryTeam();

            const isCorrect = teamInfo.number === mysteryTeam.number;

            return {
                success: true,
                guess: teamInfo,
                isCorrect
            };
        } catch (e) {
            console.error(e);
            return fail(500, { message: 'Could not fetch team info' });
        }
    }
};
