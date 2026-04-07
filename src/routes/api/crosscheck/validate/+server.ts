import { json } from '@sveltejs/kit';
import { validateGuess } from '$lib/server/crosscheck';

export async function POST({ request }) {
    const { teamNumber, horizontalId, verticalId } = await request.json();

    if (!teamNumber || !horizontalId || !verticalId) {
        return json({ error: 'Missing parameters' }, { status: 400 });
    }

    try {
        const result = await validateGuess(teamNumber, horizontalId, verticalId);
        return json(result);
    } catch (e: any) {
        return json({ error: e.message }, { status: 500 });
    }
}
