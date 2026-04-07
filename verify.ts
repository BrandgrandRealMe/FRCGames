import { getDailyMysteryTeam, getTeamInfo } from './src/lib/server/game';
import * as dotenv from 'dotenv';
dotenv.config();

async function test() {
	try {
		console.log('Fetching daily mystery team...');
		const mystery = await getDailyMysteryTeam();
		console.log('Mystery Team found:', mystery.number, mystery.nickname);
		console.log('Attributes:', JSON.stringify(mystery, null, 2));

		console.log('\nFetching guess team (254)...');
		const guess = await getTeamInfo(254);
		console.log('Guess Team found:', guess.number, guess.nickname);
		console.log('Attributes:', JSON.stringify(guess, null, 2));
	} catch (e) {
		console.error('Test failed:', e);
	}
}

test();
