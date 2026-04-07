export interface Game {
    id: string;
    title: string;
    description: string;
    href: string;
    icon: string; // This can now be a path to an SVG or a Lucide icon name
    isCustomIcon?: boolean;
    color: string;
    status: 'active' | 'coming-soon';
}

export const games: Game[] = [
    {
        id: 'blueprint',
        title: 'BluePrint',
        description: 'Deductive reasoning game for the FIRST Robotics Competition.',
        href: '/blueprint',
        icon: '/icons/blueprint.svg',
        isCustomIcon: true,
        color: '#3b82f6',
        status: 'active'
    },
    {
        id: 'crosscheck',
        title: 'CrossCheck',
        description: 'Complete the 3x3 FRC matrix by finding teams that match both criteria.',
        href: '/crosscheck',
        icon: 'LayoutGrid',
        color: '#22c55e',
        status: 'active'
    },
    {
        id: 'scoutle',
        title: '???',
        description: '???',
        href: '#',
        icon: 'Camera',
        color: '#a855f7',
        status: 'coming-soon'
    },
    {
        id: 'pit-pass',
        title: '???',
        description: '???',
        href: '#',
        icon: 'Trophy',
        color: '#eab308',
        status: 'coming-soon'
    }
];
