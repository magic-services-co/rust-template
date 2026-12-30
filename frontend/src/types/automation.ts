export type AutomationTriggerType = 'schedule' | 'map_vote_end' | 'map_start'

export type AutomationPowerSignal = 'start' | 'stop' | 'restart' | 'kill'

export type MapSizeRow = { size: number; count: number }

export type NoVotesChoice = {
    noVotesChoice?: 'random' | 'most_monuments'
    preferredSize?: number | null
}

export type AutomationStep =
    | { type: 'power'; signal: AutomationPowerSignal; timeoutSeconds?: number }
    | { type: 'command'; command: string; channel: 'ptero' | 'bm' }
    | { type: 'delay'; seconds: number }
    | { type: 'record_wipe'; name?: string | null }
    | { type: 'delete_files'; paths: string[]; onlyOnForceWipe?: boolean }
    | ({
          type: 'prepare_weekly_wipe'
          mapCount: number
          savedConfigName: string
          mapSize: number
          mapSizes?: MapSizeRow[]
          requiredMonuments?: string[]
          monumentTries?: number
          monumentFallback?: 'closest' | 'fail'
          stagingOnForceWipe?: boolean
          wipeWeekday: number
          wipeTime: string
          voteOpensDaysBefore: number
          voteClosesHoursBefore: number
          stopTimeoutSeconds: number
          blueprintPaths: string[]
      } & NoVotesChoice)
    | ({
          type: 'apply_map_winner'
          mapVoteId?: string | null
          restartAfter?: boolean
      } & NoVotesChoice)

export type ServerAutomation = {
    id: string
    serverId: string
    name: string
    enabled: boolean
    triggerType: AutomationTriggerType
    triggerAt?: string | null
    mapVoteId?: string | null
    repeats?: 'weekly' | null
    steps: AutomationStep[]
    lastExecutedTriggerKey?: string | null
    lastRunAt?: string | null
    lastRunStatus?: string | null
    lastRunError?: string | null
    lastRunNote?: string | null
    retryAt?: string | null
    server?: { server_id: string; server_name: string } | null
    mapVote?: { id: string; vote_end?: string; map_start?: string } | null
}

export type MapVoteSummary = {
    id: string
    server_id: string
    vote_start: string
    vote_end: string
    map_start: string
    enabled: boolean
}

export type PterodactylStartupVariable = {
    key: string
    name: string
    value: string
    isEditable: boolean
}

export const wipeWorkflowTemplate: AutomationStep[] = [
    { type: 'record_wipe' },
    { type: 'power', signal: 'stop', timeoutSeconds: 180 },
    { type: 'delay', seconds: 10 },
    { type: 'apply_map_winner', restartAfter: false },
    { type: 'power', signal: 'start' },
]
