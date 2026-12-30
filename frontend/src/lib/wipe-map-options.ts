import type { AutomationStep, MapSizeRow } from '@/types/automation'

export const MIN_WIPE_MAPS = 2
export const MAX_WIPE_MAPS = 8
export const MIN_MAP_SIZE = 1000
export const MAX_MAP_SIZE = 6000

type MonumentGroup = { label: string; monuments: { name: string; aliases?: string[] }[] }

const plain = (...names: string[]) => names.map((name) => ({ name }))

export const MONUMENT_GROUPS: MonumentGroup[] = [
    {
        label: 'Large monuments',
        monuments: [
            ...plain('Airfield'),
            { name: 'Apartments Complex', aliases: ['Apartment Complex'] },
            { name: 'Arctic Research Base', aliases: ['Arctic Base'] },
            { name: 'Bandit Town', aliases: ['Bandit Camp'] },
            { name: 'Excavator', aliases: ['Giant Excavator Pit'] },
            ...plain('Ferry Terminal', 'Junkyard', 'Large Harbor'),
            { name: 'Large Oilrig', aliases: ['Large Oil Rig'] },
            ...plain('Launch Site'),
            { name: 'Military Base', aliases: ['Abandoned Military Base'] },
            ...plain('Military Tunnels'),
            { name: 'Nuclear Missile Silo', aliases: ['Missile Silo'] },
            ...plain('Outpost'),
            { name: 'Powerplant', aliases: ['Power Plant'] },
            ...plain('Radtown', 'Satellite Dish', 'Sewer Branch', 'Small Harbor'),
            { name: 'Small Oilrig', aliases: ['Small Oil Rig'] },
            { name: 'Sphere Tank', aliases: ['Dome', 'The Dome'] },
            { name: 'Trainyard', aliases: ['Train Yard'] },
            { name: 'Water Treatment', aliases: ['Water Treatment Plant'] },
            { name: 'Ziggurat', aliases: ['Jungle Ziggurat'] },
        ],
    },
    {
        label: 'Small monuments',
        monuments: [
            ...plain('Fishing Village'),
            { name: 'Gas Station', aliases: ["Oxum's Gas Station"] },
            ...plain('HQM Quarry', 'Large Barn', 'Lighthouse', 'Ranch', 'Stone Quarry', 'Sulfur Quarry'),
            { name: 'Supermarket', aliases: ['Abandoned Supermarket'] },
            { name: 'Warehouse', aliases: ['Mining Outpost'] },
        ],
    },
]

export function monumentKey(name: string): string {
    return name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
}

export function mapSizeRows(step: { mapSizes?: MapSizeRow[]; mapSize: number; mapCount: number }): MapSizeRow[] {
    return step.mapSizes?.length ? step.mapSizes : [{ size: step.mapSize, count: step.mapCount }]
}

export function totalMaps(rows: MapSizeRow[]): number {
    return rows.reduce((sum, row) => sum + row.count, 0)
}

/** Returns what stops these steps from being saved, or null. */
export function wipeMapOptionsError(steps: AutomationStep[]): string | null {
    for (const step of steps) {
        if (step.type === 'prepare_weekly_wipe') {
            const total = totalMaps(mapSizeRows(step))
            if (total < MIN_WIPE_MAPS || total > MAX_WIPE_MAPS) {
                return `A weekly wipe vote needs ${MIN_WIPE_MAPS} to ${MAX_WIPE_MAPS} maps in total.`
            }
        }
        if (
            (step.type === 'prepare_weekly_wipe' || step.type === 'apply_map_winner') &&
            step.noVotesChoice === 'most_monuments' &&
            step.preferredSize != null &&
            (step.preferredSize < MIN_MAP_SIZE || step.preferredSize > MAX_MAP_SIZE)
        ) {
            return `Preferred size must be between ${MIN_MAP_SIZE} and ${MAX_MAP_SIZE}.`
        }
    }
    return null
}
