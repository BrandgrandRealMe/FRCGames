export interface Criterion {
    id: string;
    label: string;
    description: string;
    check: (teamNumber: number, syncData: any, isValidation?: boolean) => Promise<boolean> | boolean;
}

export interface SyncData {
    teams: number[];
    teamDetails: Record<number, { state?: string, country?: string, rookieYear?: number }>;
    districts: Record<string, Set<number>>;
    awards2024: Set<number>;
    impactWinners: Set<number>;
    worldChamps: Set<number>;
    blueBanners: Record<number, number>;
    criteriaMatches: Record<string, number[]>;
    teamAwardsCache: Record<number, any[]>;
    lastSync: string;
}

export interface Grid {
    horizontal: Criterion[];
    vertical: Criterion[];
}
