"use client";

import { createCollection } from "@tanstack/react-db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { queryClient } from "@/lib/query-client";
import type { ScheduleItem } from "@/db/schema";

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const scheduleCollection = createCollection(
  queryCollectionOptions<ScheduleItem, number>({
    queryClient,
    queryKey: ["schedule-items"],
    queryFn: async () => api<ScheduleItem[]>("/api/schedule"),
    getKey: (item) => item.id,

    onInsert: async ({ transaction }) => {
      const { modified } = transaction.mutations[0];
      await api("/api/schedule", {
        method: "POST",
        body: JSON.stringify(modified),
      });
      queryClient.invalidateQueries({ queryKey: ["schedule-items"] });
    },

    onUpdate: async ({ transaction }) => {
      for (const mutation of transaction.mutations) {
        const { original, modified } = mutation;
        if (modified.progressPct === original.progressPct) continue;
        const progressPct =
          modified.progressPct === null ||
          modified.progressPct === undefined ||
          modified.progressPct === ""
            ? null
            : String(modified.progressPct);
        await api(`/api/schedule/${original.id}`, {
          method: "PATCH",
          body: JSON.stringify({ progressPct }),
        });
      }
      return { refetch: true };
    },

    onDelete: async ({ transaction }) => {
      const { original } = transaction.mutations[0];
      await api(`/api/schedule/${original.id}`, { method: "DELETE" });
      queryClient.invalidateQueries({ queryKey: ["schedule-items"] });
    },
  })
);
