"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { siteSettingsQueryKey, useSiteSettings } from "@/hooks/use-site-settings";
import { backendApi } from "@/lib/api";
import { getAuthToken } from "@/lib/laravel-auth";

function authHeaders(json = false): Record<string, string> {
  const token = getAuthToken();
  const headers: Record<string, string> = { Accept: "application/json" };
  if (json) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export function HomeMapVotesSettings() {
  const queryClient = useQueryClient();
  const siteSettings = useSiteSettings();
  const showHomeMapVotes = siteSettings.data?.showHomeMapVotes !== false;

  const save = useMutation({
    mutationFn: async (next: boolean) => {
      const response = await fetch(backendApi("admin/site-settings"), {
        method: "PATCH",
        credentials: "include",
        headers: authHeaders(true),
        body: JSON.stringify({ showHomeMapVotes: next }),
      });
      if (!response.ok) throw new Error("Could not save the home page map vote option");
      return response.json();
    },
    onSuccess: (_data, next) => {
      queryClient.invalidateQueries({ queryKey: siteSettingsQueryKey });
      toast.success(next ? "Home page now shows open map votes" : "Home page map votes hidden");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <section className="rounded-md border border-border/15 p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold">Show map votes on the home page</h2>
          <p className="max-w-xl text-xs text-muted-foreground">
            When a vote is open, the home page shows one preview per server with the map images and current vote counts. The section stays hidden when no vote is open.
          </p>
        </div>
        <Switch
          checked={showHomeMapVotes}
          disabled={siteSettings.isLoading || save.isPending}
          onCheckedChange={(checked) => save.mutate(checked)}
        />
      </div>
    </section>
  );
}
