import { json } from '@sveltejs/kit';
import { generateDailyGrid } from '$lib/server/crosscheck';

export async function GET() {
    const grid = await generateDailyGrid();

    // Return only serializable data (labels and IDs)
    return json({
        horizontal: grid.horizontal.map((c: any) => ({ id: c.id, label: c.label, description: c.description })),
        vertical: grid.vertical.map((c: any) => ({ id: c.id, label: c.label, description: c.description }))
    });
}
