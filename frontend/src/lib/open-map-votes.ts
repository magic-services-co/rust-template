import type { MapVote, MapVoteOption } from "@/types/vote";

export function isMapVoteOpen(vote: MapVote, now: Date): boolean {
  const start = new Date(vote.vote_start);
  const end = new Date(vote.vote_end);
  return now >= start && now < end;
}

export function mapVoteTotalCount(vote: MapVote): number {
  return (vote.map_options ?? []).reduce((sum, option) => sum + (option.vote_count || 0), 0);
}

export function mapOptionPreviewSources(option: MapVoteOption): string[] {
  const seen = new Set<string>();
  const sources: string[] = [];
  for (const raw of [option.thumbnailUrl, option.imageUrl, option.rawImageUrl, option.imageIconUrl]) {
    const src = typeof raw === "string" ? raw.trim() : "";
    if (!src || seen.has(src)) continue;
    seen.add(src);
    sources.push(src);
  }
  return sources;
}

export function mapOptionPreviewSrc(option: MapVoteOption): string | undefined {
  return mapOptionPreviewSources(option)[0];
}

/** Open votes only, keeping one vote per server (the one that ends first). */
export function openMapVotesOnePerServer(votes: MapVote[] | undefined, now: Date): MapVote[] {
  if (!votes?.length) return [];

  const byServer = new Map<string, MapVote>();
  for (const vote of votes) {
    if (!isMapVoteOpen(vote, now)) continue;
    const key = vote.server_id || vote.server?.server_id || vote.id;
    const existing = byServer.get(key);
    if (!existing || new Date(vote.vote_end).getTime() < new Date(existing.vote_end).getTime()) {
      byServer.set(key, vote);
    }
  }

  return [...byServer.values()].sort((a, b) => {
    const nameA = a.server?.server_name || "";
    const nameB = b.server?.server_name || "";
    return nameA.localeCompare(nameB);
  });
}
