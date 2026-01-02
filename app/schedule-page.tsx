"use client";

import * as React from "react";
import { useLiveQuery } from "@tanstack/react-db";
import { scheduleCollection } from "@/lib/schedule-collection";
import type { ScheduleItem } from "@/db/schema";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm } from "@tanstack/react-form";

type TreeNode = ScheduleItem & {
  children: TreeNode[];
  level: number;
  computedProgressPct: number | null;
};

function buildTree(rows: ScheduleItem[]): TreeNode[] {
  const map = new Map<number, TreeNode>();
  const roots: TreeNode[] = [];

  for (const r of rows) {
    map.set(r.id, { ...r, children: [], level: 0, computedProgressPct: null });
  }
  for (const r of rows) {
    const node = map.get(r.id)!;
    if (r.parentId && map.has(r.parentId)) {
      const parent = map.get(r.parentId)!;
      node.level = parent.level + 1;
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const sortDeep = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.id - b.id);
    for (const n of nodes) sortDeep(n.children);
  };
  sortDeep(roots);

  const computeProgress = (node: TreeNode): number | null => {
    if (node.rowType === "activity") {
      const raw = node.progressPct;
      if (raw === null || raw === undefined || raw === "") return null;
      const num = Number(raw);
      const value = Number.isNaN(num) ? null : num;
      node.computedProgressPct = value;
      return value;
    }

    let weightedSum = 0;
    let weightTotal = 0;
    let simpleSum = 0;
    let simpleCount = 0;

    for (const child of node.children) {
      const childProgress = computeProgress(child);
      const weight = Number(child.weightPct);
      if (!Number.isNaN(weight) && weight > 0) {
        const progressValue = childProgress ?? 0;
        weightedSum += progressValue * weight;
        weightTotal += weight;
      } else {
        const progressValue = childProgress ?? 0;
        simpleSum += progressValue;
        simpleCount += 1;
      }
    }

    let value: number | null = null;
    if (weightTotal > 0) {
      const denominator = node.rowType === "project" ? 100 : weightTotal;
      value = Number((weightedSum / denominator).toFixed(2));
    }
    else if (simpleCount > 0)
      value = Number((simpleSum / simpleCount).toFixed(2));

    node.computedProgressPct = value;
    return value;
  };

  for (const root of roots) {
    computeProgress(root);
  }

  return roots;
}

function flattenTree(nodes: TreeNode[]): TreeNode[] {
  const out: TreeNode[] = [];
  const walk = (n: TreeNode) => {
    out.push(n);
    for (const c of n.children) walk(c);
  };
  for (const n of nodes) walk(n);
  return out;
}

function pct(v: unknown, blank = "-") {
  if (v === null || v === undefined || v === "") return blank;
  const num = Number(v);
  if (Number.isNaN(num)) return blank;
  return `${num.toFixed(2)}%`;
}

function formatDate(v: unknown) {
  if (!v) return "-";
  const s = String(v);
  if (!/^\d{4}-\d{2}-\d{2}/.test(s)) return s;
  const [year, month, day] = s.split("-");
  return `${day}/${month}/${year.slice(2)}`;
}

function ScheduleClient() {
  const { data: rows = [], isLoading, isError } = useLiveQuery((q) =>
    q.from({ s: scheduleCollection }).orderBy(({ s }) => s.order, "asc")
  );

  const tree = React.useMemo(() => buildTree(rows), [rows]);
  const flat = React.useMemo(() => flattenTree(tree), [tree]);

  const [collapsed, setCollapsed] = React.useState<Record<number, boolean>>({});

  const isHiddenByCollapse = React.useCallback(
    (node: TreeNode) => {
      let parentId = node.parentId ?? null;
      while (parentId) {
        if (collapsed[parentId]) return true;
        const parent = rows.find((r) => r.id === parentId);
        parentId = parent?.parentId ?? null;
      }
      return false;
    },
    [collapsed, rows]
  );

  async function seed() {
    await fetch("/api/schedule/seed", { method: "POST" });
  }

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (isError) return <div className="p-6">Error loading schedule.</div>;

  return (
    <div className="p-6">
      <Card className="w-full">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="text-lg font-semibold">Schedule</div>
          <Button variant="outline" onClick={seed}>
            Seed Example Data
          </Button>
        </CardHeader>

        <CardContent>
          <div className="rounded-md border border-zinc-200">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[140px]">Activity ID</TableHead>
                  <TableHead>Activity Name</TableHead>
                  <TableHead className="w-[110px]">Duration</TableHead>
                  <TableHead className="w-[130px]">Start Date</TableHead>
                  <TableHead className="w-[130px]">Finish Date</TableHead>
                  <TableHead className="w-[140px]">Progress</TableHead>
                  <TableHead className="w-[120px] text-right">Weight %</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {flat.map((r) => {
                  if (isHiddenByCollapse(r)) return null;

                  const isProject = r.rowType === "project";
                  const isGroup = r.rowType === "group";
                  const isGroupish = isProject || isGroup;
                  const indentPx = r.level * 18;
                  const displayProgress =
                    r.rowType === "activity"
                      ? r.progressPct
                      : r.computedProgressPct;
                  const rowClassName = isProject
                    ? "bg-emerald-500 text-white hover:bg-emerald-500"
                    : isGroup
                    ? "bg-blue-500 text-white hover:bg-blue-500"
                    : "bg-white";
                  const progressClassName = isGroupish
                    ? "font-semibold text-white"
                    : "font-semibold";

                  return (
                    <TableRow key={r.id} className={rowClassName}>
                      <TableCell
                        className={
                          r.level > 0 ? "border-l-4 border-blue-500" : ""
                        }
                      >
                        {isGroupish ? (
                          <button
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/80 text-white"
                            onClick={() =>
                              setCollapsed((p) => ({
                                ...p,
                                [r.id]: !p[r.id],
                              }))
                            }
                          >
                            <span className="text-lg leading-none">
                              {collapsed[r.id] ? "+" : "-"}
                            </span>
                          </button>
                        ) : (
                          <span>{r.activityCode}</span>
                        )}
                      </TableCell>

                      <TableCell
                        className={
                          isGroupish ? "font-semibold" : "font-semibold"
                        }
                      >
                        <div style={{ paddingLeft: indentPx }}>{r.name}</div>
                      </TableCell>

                      <TableCell>
                        {r.durationDays !== null && r.durationDays !== undefined
                          ? `${r.durationDays}d`
                          : "-"}
                      </TableCell>
                      <TableCell>{formatDate(r.startDate)}</TableCell>
                      <TableCell>{formatDate(r.finishDate)}</TableCell>

                      <TableCell>
                        {r.rowType === "activity" ? (
                          <ProgressEditor row={r} />
                        ) : (
                          <span className={progressClassName}>
                            {pct(displayProgress, "-")}
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="text-right">
                        {pct(r.weightPct, "-")}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SchedulePage() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="p-6">Loading...</div>;

  return <ScheduleClient />;
}

function ProgressEditor({ row }: { row: ScheduleItem }) {
  const form = useForm({
    defaultValues: {
      progress:
        row.progressPct === null || row.progressPct === undefined
          ? ""
          : String(row.progressPct),
    },
    onSubmit: async ({ value }) => {
      const raw = value.progress.trim();

      if (raw === "") {
        scheduleCollection.update(row.id, (draft) => {
          draft.progressPct = null as never;
        });
        return;
      }

      const num = Number(raw);
      if (Number.isNaN(num)) return;
      if (num < 0 || num > 100) return;

      scheduleCollection.update(row.id, (draft) => {
        draft.progressPct = String(num) as never;
      });
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
    >
      <form.Field
        name="progress"
        children={(field) => (
          <Input
            value={field.state.value}
            onChange={(e) => {
              const next = e.target.value;
              if (next === "") {
                field.handleChange(next);
                return;
              }
              const num = Number(next);
              if (Number.isNaN(num)) return;
              if (num < 0 || num > 100) return;
              field.handleChange(next);
            }}
            onBlur={() => form.handleSubmit()}
            placeholder="-"
            className="h-8 w-28 border-transparent bg-transparent text-right font-semibold shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
            type="number"
            inputMode="decimal"
            min={0}
            max={100}
            step="0.01"
          />
        )}
      />
    </form>
  );
}
