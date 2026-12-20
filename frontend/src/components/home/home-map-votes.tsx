"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { backendApi } from "@/lib/api";
import { HomeCardCorners } from "@/components/home/home-card-corners";
import { useNow } from "@/hooks/use-now";
import { useSiteSettings } from "@/hooks/use-site-settings";
import {
  mapOptionPreviewSources,
  mapVoteTotalCount,
  openMapVotesOnePerServer,
} from "@/lib/open-map-votes";
import { mapOptionWorldSize } from "@/lib/server-card-helpers";
import { cn } from "@/lib/utils";
import type { MapVote } from "@/types/vote";
import type { HomeTheme } from "@/lib/home-theme-defaults";

async function fetchMapVotes(): Promise<MapVote[]> {
  const response = await fetch(backendApi("maps"), { credentials: "include" });
  if (!response.ok) {
    throw new Error("Failed to fetch map votes");
  }
  return response.json();
}

function themeMark(field: keyof HomeTheme, label: string) {
  return {
    "data-theme-field": field,
    "data-theme-label": label,
  };
}

function MapPreviewImage({ sources }: { sources: string[] }) {
  const [index, setIndex] = useState(0);
  const src = sources[index];
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      className="absolute inset-0 h-full w-full object-cover opacity-85"
      onError={() => setIndex((current) => current + 1)}
    />
  );
}

export default function HomeMapVotes({
  enabled = true,
  kicker,
  title,
  titleAccent,
  subtitle,
  accentColor,
}: {
  enabled?: boolean;
  kicker: string;
  title: string;
  titleAccent?: string;
  subtitle?: string;
  accentColor: string;
}) {
  const siteSettings = useSiteSettings();
  const nowMs = useNow(30_000);
  const show = enabled && siteSettings.data?.showHomeMapVotes !== false;

  const { data: mapVotes, isLoading, isError } = useQuery<MapVote[]>({
    queryKey: ["mapVotes"],
    queryFn: fetchMapVotes,
    enabled: show,
    retry: 1,
    staleTime: 30_000,
  });

  if (!show || siteSettings.isLoading || nowMs == null || isLoading || isError) {
    return null;
  }

  const openVotes = openMapVotesOnePerServer(mapVotes, new Date(nowMs));
  if (openVotes.length === 0) {
    return null;
  }

  return (
    <section id="map-votes" className="pt-20">
      <div className="mx-auto flex max-w-[760px] flex-col items-center text-center">
        <p
          {...themeMark("mapVotesKicker", "Map votes kicker")}
          className="support-hero-kicker font-mono text-[10px] font-medium leading-[10px] tracking-[1.45px]"
        >
          {kicker}
        </p>
        <h2 className="support-hero-title pt-2.5 text-[32px] font-extrabold leading-[40px] tracking-[-1.6px] sm:text-[40px] sm:leading-[48px]">
          <span {...themeMark("mapVotesTitle", "Map votes title")}>{title}</span>
          {titleAccent ? (
            <>
              {" "}
              <span {...themeMark("mapVotesTitleAccent", "Map votes gold words")} style={{ color: accentColor }}>
                {titleAccent}
              </span>
            </>
          ) : null}
        </h2>
        {subtitle ? (
          <p
            {...themeMark("mapVotesSubtitle", "Map votes subtitle")}
            className="support-hero-subtitle max-w-[555px] pt-3 text-[14px] leading-[22px]"
          >
            {subtitle}
          </p>
        ) : null}
      </div>

      <div className={cn("home-map-votes-grid pt-10", openVotes.length === 1 && "is-single")}>
        {openVotes.map((vote) => {
          const totalVotes = mapVoteTotalCount(vote);
          const serverName = vote.server?.server_name || "Server";
          const options = [...(vote.map_options ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

          return (
            <Link
              key={vote.id}
              href={`/maps/${vote.id}`}
              className="home-map-vote-card relative block overflow-visible border p-[17px]"
              data-theme-field="showMapVotes"
              data-theme-label="Map vote preview"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-[18px] font-medium tracking-[-0.4px] text-[#eef4fb]">
                    {serverName}
                  </h3>
                  <p className="pt-1 text-[11px] text-[#a5b1bb]">
                    Ends {formatDistanceToNow(new Date(vote.vote_end), { addSuffix: true })}
                  </p>
                </div>
                <p className="shrink-0 text-right">
                  <span className="text-[16px] font-medium text-[#eef4fb]">{totalVotes.toLocaleString()}</span>
                  <span className="pl-1 text-[10px] tracking-[1.2px] text-[#a5b1bb]"> VOTES</span>
                </p>
              </div>

              <div className="home-map-vote-options pt-4">
                {options.map((option, index) => {
                  const sources = mapOptionPreviewSources(option);
                  const count = option.vote_count || 0;
                  const size = option.size ?? mapOptionWorldSize(option);
                  return (
                    <div key={option.id} className="home-map-vote-option relative overflow-hidden border border-white/10 bg-[#0b1014]">
                      <MapPreviewImage sources={sources} />
                      <span
                        aria-hidden
                        className="absolute inset-0 bg-gradient-to-b from-[rgba(5,7,10,0.08)] via-[rgba(5,7,10,0.35)] to-[#080c0f]"
                      />
                      <div className="relative flex h-full min-h-[132px] flex-col justify-between p-2.5">
                        <span className="w-fit border border-white/15 bg-[rgba(5,7,10,0.75)] px-1.5 py-0.5 text-[9px] tracking-[1.4px] text-[#d2dce6]">
                          #{index + 1}
                          {size ? ` · ${size}` : ""}
                        </span>
                        <p className="text-right text-[12px] text-[#f2f7ff]">
                          {count.toLocaleString()}{" "}
                          <span className="text-[10px] tracking-[1px] text-[#a5b1bb]">VOTES</span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="pt-4 text-[10px] tracking-[1.5px] text-[#a5b1bb]">
                CLICK TO VOTE
                <span className="float-right text-[#d6a850]">→</span>
              </p>
              <HomeCardCorners color="#ba9142" show />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
