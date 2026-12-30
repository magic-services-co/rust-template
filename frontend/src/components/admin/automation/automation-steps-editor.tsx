'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { GameServerCommandField } from '@/components/game-server-command-field'
import { MapSizesField, MonumentPicker, NoVotesField, WholeNumberInput } from '@/components/admin/automation/wipe-map-options'
import { mapSizeRows, totalMaps } from '@/lib/wipe-map-options'
import type { AutomationPowerSignal, AutomationStep } from '@/types/automation'
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react'

type Props = {
    serverId?: string
    steps: AutomationStep[]
    onChange: (steps: AutomationStep[]) => void
    hasPterodactyl?: boolean
    bmEnabled?: boolean
    disabled?: boolean
}

const stepLabels: Record<AutomationStep['type'], string> = {
    power: 'Power action',
    command: 'Console command',
    delay: 'Wait',
    record_wipe: 'Record wipe',
    delete_files: 'Delete files',
    prepare_weekly_wipe: 'Prepare weekly wipe',
    apply_map_winner: 'Apply winning map',
}

function linesToPaths(value: string): string[] {
    return value
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
}

export function AutomationStepsEditor({
    serverId,
    steps,
    onChange,
    hasPterodactyl = true,
    bmEnabled = true,
    disabled = false,
}: Props) {
    const updateStep = (index: number, step: AutomationStep) => {
        const next = [...steps]
        next[index] = step
        onChange(next)
    }

    const removeStep = (index: number) => {
        onChange(steps.filter((_, i) => i !== index))
    }

    const moveStep = (index: number, direction: -1 | 1) => {
        const target = index + direction
        if (target < 0 || target >= steps.length) return
        const next = [...steps]
        const tmp = next[index]
        next[index] = next[target]
        next[target] = tmp
        onChange(next)
    }

    const addStep = (type: AutomationStep['type']) => {
        let step: AutomationStep
        switch (type) {
            case 'power':
                step = { type: 'power', signal: 'stop', timeoutSeconds: 180 }
                break
            case 'command':
                step = { type: 'command', command: '', channel: hasPterodactyl ? 'ptero' : 'bm' }
                break
            case 'delay':
                step = { type: 'delay', seconds: 10 }
                break
            case 'record_wipe':
                step = { type: 'record_wipe' }
                break
            case 'delete_files':
                step = { type: 'delete_files', paths: [], onlyOnForceWipe: true }
                break
            case 'prepare_weekly_wipe':
                step = {
                    type: 'prepare_weekly_wipe',
                    mapCount: 4,
                    savedConfigName: '',
                    mapSize: 3500,
                    mapSizes: [{ size: 3500, count: 4 }],
                    wipeWeekday: 4,
                    wipeTime: '19:00',
                    voteOpensDaysBefore: 6,
                    voteClosesHoursBefore: 2,
                    stopTimeoutSeconds: 180,
                    blueprintPaths: [],
                }
                break
            case 'apply_map_winner':
                step = { type: 'apply_map_winner', restartAfter: false }
                break
        }
        onChange([...steps, step])
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => addStep('record_wipe')}>
                    <Plus className="h-4 w-4 mr-1" /> Record wipe
                </Button>
                <Button type="button" variant="outline" size="sm" disabled={disabled || !hasPterodactyl} onClick={() => addStep('power')}>
                    <Plus className="h-4 w-4 mr-1" /> Power
                </Button>
                <Button type="button" variant="outline" size="sm" disabled={disabled || !hasPterodactyl} onClick={() => addStep('delete_files')}>
                    <Plus className="h-4 w-4 mr-1" /> Delete files
                </Button>
                <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => addStep('command')}>
                    <Plus className="h-4 w-4 mr-1" /> Command
                </Button>
                <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => addStep('delay')}>
                    <Plus className="h-4 w-4 mr-1" /> Delay
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled || !hasPterodactyl}
                    onClick={() => addStep('apply_map_winner')}
                >
                    <Plus className="h-4 w-4 mr-1" /> Winning map
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    onClick={() => addStep('prepare_weekly_wipe')}
                >
                    <Plus className="h-4 w-4 mr-1" /> Weekly wipe
                </Button>
            </div>

            {steps.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">Add steps to define what runs when the trigger fires.</p>
            ) : (
                <div className="space-y-3">
                    {steps.map((step, index) => (
                        <div key={index} className="rounded-lg border p-4 space-y-3 bg-card">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium">
                                    {index + 1}. {stepLabels[step.type]}
                                </span>
                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={disabled || index === 0}
                                        onClick={() => moveStep(index, -1)}
                                    >
                                        <ChevronUp className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={disabled || index === steps.length - 1}
                                        onClick={() => moveStep(index, 1)}
                                    >
                                        <ChevronDown className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={disabled}
                                        onClick={() => removeStep(index)}
                                    >
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </div>
                            </div>

                            {step.type === 'power' && (
                                <div className="flex flex-wrap items-center gap-2">
                                    <Select
                                        value={step.signal}
                                        onValueChange={(v) =>
                                            updateStep(index, {
                                                type: 'power',
                                                signal: v as AutomationPowerSignal,
                                                timeoutSeconds: v === 'stop' ? (step.timeoutSeconds ?? 180) : undefined,
                                            })
                                        }
                                        disabled={disabled || !hasPterodactyl}
                                    >
                                        <SelectTrigger className="w-40">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="z-[250]">
                                            <SelectItem value="start">Start</SelectItem>
                                            <SelectItem value="stop">Stop</SelectItem>
                                            <SelectItem value="restart">Restart</SelectItem>
                                            <SelectItem value="kill">Kill</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {step.signal === 'stop' && (
                                        <>
                                            <Label className="text-xs text-muted-foreground">Kill after</Label>
                                            <Input
                                                type="number"
                                                min={0}
                                                max={900}
                                                className="w-24"
                                                disabled={disabled}
                                                value={step.timeoutSeconds ?? 0}
                                                onChange={(e) =>
                                                    updateStep(index, {
                                                        ...step,
                                                        timeoutSeconds: Number(e.target.value) || 0,
                                                    })
                                                }
                                            />
                                            <span className="text-xs text-muted-foreground">seconds (0 waits forever)</span>
                                        </>
                                    )}
                                </div>
                            )}

                            {step.type === 'command' && (
                                <GameServerCommandField
                                    serverId={serverId}
                                    value={{ command: step.command, channel: step.channel }}
                                    onChange={(v) =>
                                        updateStep(index, {
                                            type: 'command',
                                            command: v.command,
                                            channel: v.channel,
                                        })
                                    }
                                    hasPterodactyl={hasPterodactyl}
                                    bmEnabled={bmEnabled}
                                    disabled={disabled}
                                    label=""
                                    description=""
                                    commandPlaceholder="e.g. wipe or oxide.reload *"
                                />
                            )}

                            {step.type === 'delay' && (
                                <div>
                                    <Label className="text-xs">Seconds</Label>
                                    <Input
                                        type="number"
                                        min={1}
                                        max={600}
                                        value={step.seconds}
                                        disabled={disabled}
                                        onChange={(e) =>
                                            updateStep(index, {
                                                type: 'delay',
                                                seconds: Math.max(1, Math.min(600, Number(e.target.value) || 1)),
                                            })
                                        }
                                    />
                                </div>
                            )}

                            {step.type === 'record_wipe' && (
                                <div className="space-y-2">
                                    <p className="text-xs text-muted-foreground">
                                        Same as Leaderboard → Record wipe. Closes the current wipe and starts a new one. Put this before the stop.
                                    </p>
                                    <Input
                                        placeholder="Wipe name (optional)"
                                        value={step.name ?? ''}
                                        disabled={disabled}
                                        onChange={(e) => updateStep(index, { ...step, name: e.target.value })}
                                    />
                                </div>
                            )}

                            {step.type === 'delete_files' && (
                                <div className="space-y-2">
                                    <p className="text-xs text-muted-foreground">
                                        Panel file paths, one per line, relative to the server root. Example: server/rust/player.blueprints.db
                                    </p>
                                    <Textarea
                                        rows={3}
                                        disabled={disabled}
                                        value={step.paths.join('\n')}
                                        onChange={(e) =>
                                            updateStep(index, { ...step, paths: linesToPaths(e.target.value) })
                                        }
                                    />
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            checked={step.onlyOnForceWipe !== false}
                                            disabled={disabled}
                                            onCheckedChange={(onlyOnForceWipe) => updateStep(index, { ...step, onlyOnForceWipe })}
                                        />
                                        <Label className="text-xs">Only on the monthly force wipe (first Thursday)</Label>
                                    </div>
                                </div>
                            )}

                            {step.type === 'prepare_weekly_wipe' && (
                                <div className="grid gap-2 sm:grid-cols-2">
                                    <p className="text-xs text-muted-foreground sm:col-span-2">
                                        Generates maps from a RustMaps saved config, opens a vote, and creates the wipe schedule for the next wipe time. Put this on a schedule that repeats every week.
                                    </p>
                                    <div className="space-y-1 sm:col-span-2">
                                        <Label className="text-xs">RustMaps saved config</Label>
                                        <Input
                                            placeholder="Config name"
                                            value={step.savedConfigName}
                                            disabled={disabled}
                                            onChange={(e) => updateStep(index, { ...step, savedConfigName: e.target.value })}
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <MapSizesField
                                            rows={mapSizeRows(step)}
                                            disabled={disabled}
                                            onChange={(mapSizes) =>
                                                updateStep(index, {
                                                    ...step,
                                                    mapSizes,
                                                    mapSize: mapSizes[0].size,
                                                    mapCount: totalMaps(mapSizes),
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="space-y-2 sm:col-span-2">
                                        <Label className="text-xs">Required monuments</Label>
                                        <MonumentPicker
                                            value={step.requiredMonuments ?? []}
                                            disabled={disabled}
                                            onChange={(requiredMonuments) => updateStep(index, { ...step, requiredMonuments })}
                                        />
                                        {(step.requiredMonuments?.length ?? 0) > 0 && (
                                            <>
                                                <div className="grid gap-2 sm:grid-cols-2">
                                                    <div className="space-y-1">
                                                        <Label htmlFor={`tries-${index}`} className="text-xs">Tries per map</Label>
                                                        <WholeNumberInput
                                                            id={`tries-${index}`}
                                                            min={1}
                                                            max={10}
                                                            value={step.monumentTries ?? 5}
                                                            disabled={disabled}
                                                            onValueChange={(monumentTries) => updateStep(index, { ...step, monumentTries })}
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label htmlFor={`fallback-${index}`} className="text-xs">If no try has them all</Label>
                                                        <Select
                                                            value={step.monumentFallback ?? 'closest'}
                                                            disabled={disabled}
                                                            onValueChange={(v) =>
                                                                updateStep(index, { ...step, monumentFallback: v as 'closest' | 'fail' })
                                                            }
                                                        >
                                                            <SelectTrigger id={`fallback-${index}`}>
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent className="z-[250]">
                                                                <SelectItem value="closest">Use the closest map</SelectItem>
                                                                <SelectItem value="fail">Stop without creating a vote</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    A map missing any of these gets a new seed. Each try generates a full map and uses RustMaps quota, up to{' '}
                                                    {totalMaps(mapSizeRows(step)) * (step.monumentTries ?? 5)} maps per wipe.
                                                </p>
                                            </>
                                        )}
                                    </div>
                                    <div className="space-y-1 py-1 sm:col-span-2">
                                        <div className="flex items-center gap-2">
                                            <Switch
                                                id={`staging-${index}`}
                                                checked={Boolean(step.stagingOnForceWipe)}
                                                disabled={disabled}
                                                onCheckedChange={(stagingOnForceWipe) => updateStep(index, { ...step, stagingOnForceWipe })}
                                            />
                                            <Label htmlFor={`staging-${index}`} className="text-sm font-normal">
                                                Use staging maps for the monthly force wipe (first Thursday)
                                            </Label>
                                        </div>
                                        {step.stagingOnForceWipe && (
                                            <p className="text-xs text-muted-foreground">
                                                {step.wipeWeekday !== 4 && 'The wipe day has to be Thursday (4) for this to apply. '}
                                                RustMaps opens staging generation a few days before the wipe. Until then this step tries again every day, and the vote opens once the maps are ready.{' '}
                                                <a href="https://rustmaps.com/schedule" target="_blank" rel="noreferrer" className="underline">
                                                    RustMaps schedule
                                                </a>
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Wipe day (0 Sun – 6 Sat)</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            max={6}
                                            value={step.wipeWeekday}
                                            disabled={disabled}
                                            onChange={(e) => updateStep(index, { ...step, wipeWeekday: Number(e.target.value) || 0 })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Wipe time (UTC)</Label>
                                        <Input
                                            value={step.wipeTime}
                                            disabled={disabled}
                                            onChange={(e) => updateStep(index, { ...step, wipeTime: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Vote opens (days before)</Label>
                                        <Input
                                            type="number"
                                            min={1}
                                            max={6}
                                            value={step.voteOpensDaysBefore}
                                            disabled={disabled}
                                            onChange={(e) =>
                                                updateStep(index, { ...step, voteOpensDaysBefore: Number(e.target.value) || 6 })
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Vote closes (hours before)</Label>
                                        <Input
                                            type="number"
                                            min={1}
                                            max={48}
                                            value={step.voteClosesHoursBefore}
                                            disabled={disabled}
                                            onChange={(e) =>
                                                updateStep(index, { ...step, voteClosesHoursBefore: Number(e.target.value) || 2 })
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Stop timeout (seconds)</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            max={900}
                                            value={step.stopTimeoutSeconds}
                                            disabled={disabled}
                                            onChange={(e) =>
                                                updateStep(index, { ...step, stopTimeoutSeconds: Number(e.target.value) || 0 })
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1 sm:col-span-2">
                                        <Label className="text-xs">Blueprint paths (deleted only on force wipe)</Label>
                                        <Textarea
                                            rows={3}
                                            disabled={disabled}
                                            placeholder="server/rust/player.blueprints.db"
                                            value={step.blueprintPaths.join('\n')}
                                            onChange={(e) =>
                                                updateStep(index, { ...step, blueprintPaths: linesToPaths(e.target.value) })
                                            }
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <NoVotesField
                                            id={`no-votes-${index}`}
                                            value={step}
                                            disabled={disabled}
                                            onChange={(choice) => updateStep(index, { ...step, ...choice })}
                                        />
                                    </div>
                                </div>
                            )}

                            {step.type === 'apply_map_winner' && (
                                <div className="space-y-3">
                                    <p className="text-xs text-muted-foreground">
                                        Sets the panel startup variables from the winning map. A custom map sets MAP_URL and clears seed and size. A procedural map sets seed and size and clears MAP_URL. A tie picks one of the tied options at random.
                                    </p>
                                    <NoVotesField
                                        id={`no-votes-${index}`}
                                        value={step}
                                        disabled={disabled}
                                        onChange={(choice) => updateStep(index, { ...step, ...choice })}
                                    />
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            id={`restart-${index}`}
                                            checked={Boolean(step.restartAfter)}
                                            disabled={disabled}
                                            onCheckedChange={(checked) =>
                                                updateStep(index, { ...step, restartAfter: checked })
                                            }
                                        />
                                        <Label htmlFor={`restart-${index}`} className="text-sm font-normal">
                                            Restart server after updating variables
                                        </Label>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
