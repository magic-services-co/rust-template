'use client'

import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import {
    MAX_MAP_SIZE,
    MAX_WIPE_MAPS,
    MIN_MAP_SIZE,
    MIN_WIPE_MAPS,
    MONUMENT_GROUPS,
    monumentKey,
    totalMaps,
} from '@/lib/wipe-map-options'
import type { MapSizeRow, NoVotesChoice } from '@/types/automation'
import { Check, Plus, Trash2, X } from 'lucide-react'
import { useState, type ComponentProps } from 'react'

export function WholeNumberInput({
    value,
    min,
    max,
    onValueChange,
    ...props
}: Omit<ComponentProps<typeof Input>, 'value' | 'onChange' | 'type' | 'min' | 'max'> & {
    value: number
    min: number
    max: number
    onValueChange: (value: number) => void
}) {
    const [draft, setDraft] = useState<string | null>(null)

    const commit = () => {
        if (draft === null) return
        const parsed = parseInt(draft, 10)
        if (Number.isFinite(parsed)) {
            const next = Math.min(max, Math.max(min, parsed))
            if (next !== value) onValueChange(next)
        }
        setDraft(null)
    }

    return (
        <Input
            {...props}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={draft ?? String(value)}
            onChange={(e) => {
                setDraft(e.target.value)
                const parsed = parseInt(e.target.value, 10)
                if (Number.isFinite(parsed) && parsed >= min && parsed <= max) onValueChange(parsed)
            }}
            onBlur={commit}
            onKeyDown={(e) => {
                if (e.key === 'Enter') commit()
            }}
        />
    )
}

export function MapSizesField({
    rows,
    onChange,
    disabled,
}: {
    rows: MapSizeRow[]
    onChange: (rows: MapSizeRow[]) => void
    disabled?: boolean
}) {
    const total = totalMaps(rows)
    const valid = total >= MIN_WIPE_MAPS && total <= MAX_WIPE_MAPS
    const update = (index: number, patch: Partial<MapSizeRow>) =>
        onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)))

    const add = () => {
        const used = new Set(rows.map((row) => row.size))
        let size = Math.min(MAX_MAP_SIZE, rows[rows.length - 1].size + 250)
        while (used.has(size) && size > MIN_MAP_SIZE) size -= 250
        onChange([...rows, { size: Math.max(MIN_MAP_SIZE, size), count: 1 }])
    }

    return (
        <div className="space-y-2">
            <div className="grid max-w-sm grid-cols-[1fr_6rem_2.5rem] gap-2">
                <Label className="text-xs">Size</Label>
                <Label className="text-xs">Maps</Label>
            </div>
            {rows.map((row, index) => (
                <div key={index} className="grid max-w-sm grid-cols-[1fr_6rem_2.5rem] items-center gap-2">
                    <WholeNumberInput
                        aria-label={`Map size ${index + 1}`}
                        min={MIN_MAP_SIZE}
                        max={MAX_MAP_SIZE}
                        value={row.size}
                        disabled={disabled}
                        onValueChange={(size) => update(index, { size })}
                    />
                    <WholeNumberInput
                        aria-label={`Number of maps for size ${index + 1}`}
                        min={1}
                        max={Math.max(1, MAX_WIPE_MAPS - (total - row.count))}
                        value={row.count}
                        disabled={disabled}
                        onValueChange={(count) => update(index, { count })}
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove map size ${index + 1}`}
                        disabled={disabled || rows.length === 1}
                        onClick={() => onChange(rows.filter((_, i) => i !== index))}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ))}
            <div className="flex flex-wrap items-center gap-3">
                <Button type="button" variant="outline" size="sm" disabled={disabled || total >= MAX_WIPE_MAPS} onClick={add}>
                    <Plus className="mr-1 h-4 w-4" /> Add size
                </Button>
                <span className={cn('text-xs', valid ? 'text-muted-foreground' : 'text-destructive')}>
                    {total} {total === 1 ? 'map' : 'maps'} in total ({MIN_WIPE_MAPS} to {MAX_WIPE_MAPS} allowed)
                </span>
            </div>
        </div>
    )
}

export function MonumentPicker({
    value,
    onChange,
    disabled,
}: {
    value: string[]
    onChange: (value: string[]) => void
    disabled?: boolean
}) {
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState('')
    const selected = new Set(value.map(monumentKey))
    const query = monumentKey(search)

    const groups = MONUMENT_GROUPS.map((group) => ({
        ...group,
        monuments: group.monuments.filter((m) =>
            [m.name, ...(m.aliases ?? [])].some((name) => monumentKey(name).includes(query))
        ),
    })).filter((group) => group.monuments.length > 0)

    const custom = search.trim().replace(/\s+/g, ' ').slice(0, 80)
    const known = MONUMENT_GROUPS.some((group) =>
        group.monuments.some((m) => [m.name, ...(m.aliases ?? [])].some((name) => monumentKey(name) === query))
    )
    const canAddCustom = query !== '' && !known && !selected.has(query)

    const toggle = (name: string) => {
        const key = monumentKey(name)
        onChange(selected.has(key) ? value.filter((v) => monumentKey(v) !== key) : [...value, name])
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            {value.map((name) => (
                <span key={name} className="inline-flex items-center gap-1 rounded-full border bg-secondary py-1 pl-3 pr-1.5 text-xs">
                    {name}
                    <button
                        type="button"
                        className="rounded-full p-0.5 hover:bg-foreground/10 disabled:opacity-50"
                        aria-label={`Remove ${name}`}
                        disabled={disabled}
                        onClick={() => toggle(name)}
                    >
                        <X className="h-3 w-3" />
                    </button>
                </span>
            ))}
            <Popover
                open={open}
                onOpenChange={(next) => {
                    setOpen(next)
                    if (!next) setSearch('')
                }}
            >
                <PopoverTrigger asChild>
                    <Button type="button" variant="outline" size="sm" disabled={disabled}>
                        <Plus className="mr-1 h-4 w-4" /> Add monument
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72 p-0" align="start">
                    <Command shouldFilter={false}>
                        <CommandInput placeholder="Search monuments..." value={search} onValueChange={setSearch} />
                        <CommandList>
                            <CommandEmpty>No monuments found.</CommandEmpty>
                            {groups.map((group) => (
                                <CommandGroup key={group.label} heading={group.label}>
                                    {group.monuments.map((m) => (
                                        <CommandItem key={m.name} value={m.name} onSelect={() => toggle(m.name)}>
                                            <Check className={cn('mr-2 h-4 w-4', selected.has(monumentKey(m.name)) ? 'opacity-100' : 'opacity-0')} />
                                            {m.name}
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            ))}
                            {canAddCustom && (
                                <CommandGroup heading="Custom monument">
                                    <CommandItem
                                        value={`custom:${custom}`}
                                        onSelect={() => {
                                            toggle(custom)
                                            setSearch('')
                                        }}
                                    >
                                        <Plus className="mr-2 h-4 w-4" /> Add &quot;{custom}&quot;
                                    </CommandItem>
                                </CommandGroup>
                            )}
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    )
}

export function NoVotesField({
    id,
    value,
    onChange,
    disabled,
}: {
    id: string
    value: NoVotesChoice
    onChange: (value: NoVotesChoice) => void
    disabled?: boolean
}) {
    const mostMonuments = value.noVotesChoice === 'most_monuments'

    return (
        <div className="space-y-2">
            <div className="grid gap-2 sm:grid-cols-2">
                <div className="space-y-1">
                    <Label htmlFor={`${id}-choice`} className="text-xs">If nobody votes</Label>
                    <Select
                        value={mostMonuments ? 'most_monuments' : 'random'}
                        disabled={disabled}
                        onValueChange={(v) =>
                            onChange(
                                v === 'most_monuments'
                                    ? { noVotesChoice: 'most_monuments', preferredSize: value.preferredSize ?? null }
                                    : { noVotesChoice: 'random', preferredSize: null }
                            )
                        }
                    >
                        <SelectTrigger id={`${id}-choice`}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="z-[250]">
                            <SelectItem value="random">Pick a random map</SelectItem>
                            <SelectItem value="most_monuments">Pick the map with the most monuments</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                {mostMonuments && (
                    <div className="space-y-1">
                        <Label htmlFor={`${id}-size`} className="text-xs">Preferred size (optional)</Label>
                        <Input
                            id={`${id}-size`}
                            type="number"
                            inputMode="numeric"
                            min={MIN_MAP_SIZE}
                            max={MAX_MAP_SIZE}
                            placeholder="Any size"
                            disabled={disabled}
                            value={value.preferredSize ?? ''}
                            onChange={(e) => {
                                const parsed = parseInt(e.target.value, 10)
                                onChange({
                                    noVotesChoice: 'most_monuments',
                                    preferredSize: Number.isFinite(parsed) ? parsed : null,
                                })
                            }}
                        />
                    </div>
                )}
            </div>
            {mostMonuments && (
                <p className="text-xs text-muted-foreground">
                    Only maps of the preferred size are compared. If the size is empty or no map has it, every map is compared.
                    Large, small, and custom monuments count. Rocks, caves, powerlines, and similar scenery do not.
                </p>
            )}
        </div>
    )
}
