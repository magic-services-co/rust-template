"use client";

import { format } from "date-fns";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useNow } from "@/hooks/use-now";
import { formatNextWipeCountdown, resolveServerNextWipeMs } from "@/lib/next-wipe";
import type { ServerData } from "@/hooks/use-server-data";

export function NextWipeCountdown({ data }: { data: ServerData }) {
  const now = useNow(1000);
  if (now == null) {
    return null;
  }

  const targetMs = resolveServerNextWipeMs({
    rustNextWipe: data.attributes.details?.rust_next_wipe,
    rustLastWipe: data.attributes.details?.rust_last_wipe,
    wipeSchedule: data.wipe_schedule,
    now,
  });

  if (targetMs == null) {
    return null;
  }

  const label = formatNextWipeCountdown(targetMs, now);

  return (
    <div className="pt-3 text-[9px] leading-[13.5px]">
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="server-card-meta cursor-help text-[#d6a850]">{label}</span>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          {format(targetMs, "MMM d, yyyy h:mm a")}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
