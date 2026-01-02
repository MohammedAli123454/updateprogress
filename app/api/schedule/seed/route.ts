import { NextResponse } from "next/server";
import { db } from "@/db";
import { scheduleItems } from "@/db/schema";

export async function POST() {
  const [project] = await db
    .insert(scheduleItems)
    .values({
      rowType: "project",
      name: "Construction of Fudah Camp Building",
      order: 0,
      durationDays: 83,
      startDate: "2025-10-05",
      finishDate: "2026-01-08",
      manhours: "880.00",
      progressPct: null,
      weightPct: "100.00",
    })
    .returning();

  async function addGroup(opts: {
    name: string;
    order: number;
    durationDays?: number | null;
    startDate?: string | null;
    finishDate?: string | null;
    manhours: string;
    weightPct: string;
  }) {
    const [g] = await db
      .insert(scheduleItems)
      .values({
        rowType: "group",
        parentId: project.id,
        name: opts.name,
        order: opts.order,
        durationDays: opts.durationDays ?? null,
        startDate: opts.startDate ?? null,
        finishDate: opts.finishDate ?? null,
        manhours: opts.manhours,
        progressPct: null,
        weightPct: opts.weightPct,
      })
      .returning();
    return g;
  }

  async function addActivities(
    groupId: number,
    items: Array<{
      activityCode: string;
      name: string;
      order: number;
      durationDays: number;
      startDate?: string | null;
      finishDate?: string | null;
      manhours: string;
      weightPct: string;
    }>
  ) {
    await db.insert(scheduleItems).values(
      items.map((a) => ({
        rowType: "activity",
        parentId: groupId,
        activityCode: a.activityCode,
        name: a.name,
        order: a.order,
        durationDays: a.durationDays,
        startDate: a.startDate ?? null,
        finishDate: a.finishDate ?? null,
        manhours: a.manhours,
        progressPct: null,
        weightPct: a.weightPct,
      }))
    );
  }

  const milestones = await addGroup({
      name: "Milestones",
      order: 10,
      durationDays: null,
      startDate: null,
      finishDate: null,
      manhours: "40.00",
      weightPct: "8.00",
    });

  await addActivities(milestones.id, [
      {
        activityCode: "A1000",
        name: "NTP / Mobilization Complete",
        order: 11,
        durationDays: 0,
        startDate: "2025-10-05",
        finishDate: "2025-10-05",
        manhours: "2.00",
        weightPct: "1.00",
      },
      {
        activityCode: "A1010",
        name: "Survey & Setting Out Approved",
        order: 12,
        durationDays: 0,
        startDate: "2025-10-06",
        finishDate: "2025-10-06",
        manhours: "2.00",
        weightPct: "1.00",
      },
      {
        activityCode: "A1020",
        name: "Foundation Inspection Accepted",
        order: 13,
        durationDays: 0,
        startDate: "2025-10-15",
        finishDate: "2025-10-15",
        manhours: "2.00",
        weightPct: "1.00",
      },
      {
        activityCode: "A1030",
        name: "Structural Frame Completed",
        order: 14,
        durationDays: 0,
        startDate: "2025-11-25",
        finishDate: "2025-11-25",
        manhours: "2.00",
        weightPct: "1.00",
      },
      {
        activityCode: "A1040",
        name: "MEP First Fix Complete",
        order: 15,
        durationDays: 0,
        startDate: "2025-12-20",
        finishDate: "2025-12-20",
        manhours: "2.00",
        weightPct: "1.00",
      },
      {
        activityCode: "A1050",
        name: "Substantial Completion / Handover",
        order: 16,
        durationDays: 0,
        startDate: "2026-01-08",
        finishDate: "2026-01-08",
        manhours: "2.00",
        weightPct: "3.00",
      },
    ]);

  const earthwork = await addGroup({
      name: "Earthwork & Excavation",
      order: 20,
      durationDays: 12,
      startDate: "2025-10-05",
      finishDate: "2025-10-20",
      manhours: "120.00",
      weightPct: "12.00",
    });

  await addActivities(earthwork.id, [
      {
        activityCode: "A1100",
        name: "Site Clearing & Grubbing",
        order: 21,
        durationDays: 2,
        startDate: "2025-10-05",
        finishDate: "2025-10-06",
        manhours: "10.00",
        weightPct: "2.00",
      },
      {
        activityCode: "A1110",
        name: "Excavation to Required Depth",
        order: 22,
        durationDays: 4,
        startDate: "2025-10-07",
        finishDate: "2025-10-10",
        manhours: "30.00",
        weightPct: "3.00",
      },
      {
        activityCode: "A1120",
        name: "Dewatering / Water Disposal (if any)",
        order: 23,
        durationDays: 2,
        startDate: "2025-10-07",
        finishDate: "2025-10-08",
        manhours: "10.00",
        weightPct: "1.00",
      },
      {
        activityCode: "A1130",
        name: "Compaction & Field Density Test",
        order: 24,
        durationDays: 2,
        startDate: "2025-10-11",
        finishDate: "2025-10-12",
        manhours: "20.00",
        weightPct: "2.00",
      },
      {
        activityCode: "A1140",
        name: "Lean Concrete (PCC) for Foundation Bed",
        order: 25,
        durationDays: 2,
        startDate: "2025-10-13",
        finishDate: "2025-10-14",
        manhours: "50.00",
        weightPct: "4.00",
      },
    ]);

  const foundation = await addGroup({
      name: "Foundation Work",
      order: 30,
      durationDays: 18,
      startDate: "2025-10-15",
      finishDate: "2025-11-05",
      manhours: "160.00",
      weightPct: "18.00",
    });

  await addActivities(foundation.id, [
      {
        activityCode: "A1200",
        name: "Formwork for Footings",
        order: 31,
        durationDays: 3,
        startDate: "2025-10-15",
        finishDate: "2025-10-17",
        manhours: "20.00",
        weightPct: "3.00",
      },
      {
        activityCode: "A1210",
        name: "Rebar Fixing for Footings",
        order: 32,
        durationDays: 4,
        startDate: "2025-10-18",
        finishDate: "2025-10-21",
        manhours: "25.00",
        weightPct: "4.00",
      },
      {
        activityCode: "A1220",
        name: "Embed Plates / Anchor Bolts Installation",
        order: 33,
        durationDays: 2,
        startDate: "2025-10-22",
        finishDate: "2025-10-23",
        manhours: "10.00",
        weightPct: "2.00",
      },
      {
        activityCode: "A1230",
        name: "Concrete Pouring for Footings",
        order: 34,
        durationDays: 2,
        startDate: "2025-10-24",
        finishDate: "2025-10-25",
        manhours: "35.00",
        weightPct: "4.00",
      },
      {
        activityCode: "A1240",
        name: "Curing & De-shuttering",
        order: 35,
        durationDays: 3,
        startDate: "2025-10-26",
        finishDate: "2025-10-28",
        manhours: "15.00",
        weightPct: "2.00",
      },
      {
        activityCode: "A1250",
        name: "Backfilling & Compaction",
        order: 36,
        durationDays: 4,
        startDate: "2025-10-29",
        finishDate: "2025-11-01",
        manhours: "20.00",
        weightPct: "2.00",
      },
      {
        activityCode: "A1260",
        name: "Plinth Beam / Pedestal Works",
        order: 37,
        durationDays: 4,
        startDate: "2025-11-02",
        finishDate: "2025-11-05",
        manhours: "35.00",
        weightPct: "1.00",
      },
    ]);

  const superstructure = await addGroup({
      name: "Superstructure",
      order: 40,
      durationDays: 25,
      startDate: "2025-11-06",
      finishDate: "2025-12-05",
      manhours: "220.00",
      weightPct: "22.00",
    });

  await addActivities(superstructure.id, [
      {
        activityCode: "A1300",
        name: "Columns / Starter Bars",
        order: 41,
        durationDays: 5,
        startDate: "2025-11-06",
        finishDate: "2025-11-10",
        manhours: "30.00",
        weightPct: "3.00",
      },
      {
        activityCode: "A1310",
        name: "Slab Formwork & Rebar (Level 1)",
        order: 42,
        durationDays: 6,
        startDate: "2025-11-11",
        finishDate: "2025-11-16",
        manhours: "45.00",
        weightPct: "5.00",
      },
      {
        activityCode: "A1320",
        name: "Concrete Pour (Level 1)",
        order: 43,
        durationDays: 2,
        startDate: "2025-11-17",
        finishDate: "2025-11-18",
        manhours: "25.00",
        weightPct: "3.00",
      },
      {
        activityCode: "A1330",
        name: "Blockwork / Partition Walls",
        order: 44,
        durationDays: 6,
        startDate: "2025-11-19",
        finishDate: "2025-11-24",
        manhours: "35.00",
        weightPct: "4.00",
      },
      {
        activityCode: "A1340",
        name: "Roof Slab / Truss Installation",
        order: 45,
        durationDays: 4,
        startDate: "2025-11-25",
        finishDate: "2025-11-28",
        manhours: "30.00",
        weightPct: "4.00",
      },
      {
        activityCode: "A1350",
        name: "Staircase Works",
        order: 46,
        durationDays: 3,
        startDate: "2025-11-29",
        finishDate: "2025-12-01",
        manhours: "20.00",
        weightPct: "2.00",
      },
      {
        activityCode: "A1360",
        name: "Plaster Preparation / Surface Checks",
        order: 47,
        durationDays: 4,
        startDate: "2025-12-02",
        finishDate: "2025-12-05",
        manhours: "35.00",
        weightPct: "1.00",
      },
    ]);

  const finishes = await addGroup({
      name: "Architectural & Finishes",
      order: 50,
      durationDays: 24,
      startDate: "2025-12-06",
      finishDate: "2026-01-05",
      manhours: "220.00",
      weightPct: "18.00",
    });

  await addActivities(finishes.id, [
      {
        activityCode: "A1400",
        name: "Internal Plastering",
        order: 51,
        durationDays: 5,
        startDate: "2025-12-06",
        finishDate: "2025-12-10",
        manhours: "35.00",
        weightPct: "3.00",
      },
      {
        activityCode: "A1410",
        name: "Putty / Primer",
        order: 52,
        durationDays: 4,
        startDate: "2025-12-11",
        finishDate: "2025-12-14",
        manhours: "25.00",
        weightPct: "2.00",
      },
      {
        activityCode: "A1420",
        name: "Painting (1st & 2nd Coat)",
        order: 53,
        durationDays: 6,
        startDate: "2025-12-15",
        finishDate: "2025-12-20",
        manhours: "40.00",
        weightPct: "4.00",
      },
      {
        activityCode: "A1430",
        name: "Floor Tiling",
        order: 54,
        durationDays: 6,
        startDate: "2025-12-21",
        finishDate: "2025-12-26",
        manhours: "45.00",
        weightPct: "4.00",
      },
      {
        activityCode: "A1440",
        name: "Ceiling / Gypsum Works",
        order: 55,
        durationDays: 4,
        startDate: "2025-12-27",
        finishDate: "2025-12-30",
        manhours: "30.00",
        weightPct: "2.50",
      },
      {
        activityCode: "A1450",
        name: "Doors, Windows & Hardware Installation",
        order: 56,
        durationDays: 6,
        startDate: "2025-12-31",
        finishDate: "2026-01-05",
        manhours: "45.00",
        weightPct: "2.50",
      },
    ]);

  const mep = await addGroup({
      name: "MEP Works",
      order: 60,
      durationDays: 25,
      startDate: "2025-12-10",
      finishDate: "2026-01-07",
      manhours: "240.00",
      weightPct: "20.00",
    });

  await addActivities(mep.id, [
      {
        activityCode: "A1500",
        name: "Electrical Conduiting / Rough-in",
        order: 61,
        durationDays: 6,
        startDate: "2025-12-10",
        finishDate: "2025-12-15",
        manhours: "40.00",
        weightPct: "4.00",
      },
      {
        activityCode: "A1510",
        name: "Cabling & DB Installation",
        order: 62,
        durationDays: 6,
        startDate: "2025-12-16",
        finishDate: "2025-12-21",
        manhours: "45.00",
        weightPct: "4.00",
      },
      {
        activityCode: "A1520",
        name: "Lighting Fixtures Installation",
        order: 63,
        durationDays: 4,
        startDate: "2025-12-22",
        finishDate: "2025-12-25",
        manhours: "30.00",
        weightPct: "3.00",
      },
      {
        activityCode: "A1530",
        name: "Plumbing Piping & Fixtures",
        order: 64,
        durationDays: 7,
        startDate: "2025-12-18",
        finishDate: "2025-12-24",
        manhours: "40.00",
        weightPct: "4.00",
      },
      {
        activityCode: "A1540",
        name: "HVAC Installation (Indoor/Outdoor Units)",
        order: 65,
        durationDays: 6,
        startDate: "2025-12-26",
        finishDate: "2025-12-31",
        manhours: "55.00",
        weightPct: "4.00",
      },
      {
        activityCode: "A1550",
        name: "Testing & Commissioning (MEP)",
        order: 66,
        durationDays: 4,
        startDate: "2026-01-03",
        finishDate: "2026-01-07",
        manhours: "30.00",
        weightPct: "1.00",
      },
    ]);

  const external = await addGroup({
      name: "External Works",
      order: 70,
      durationDays: 14,
      startDate: "2025-12-20",
      finishDate: "2026-01-08",
      manhours: "140.00",
      weightPct: "10.00",
    });

  await addActivities(external.id, [
      {
        activityCode: "A1600",
        name: "Backfilling Around Building",
        order: 71,
        durationDays: 4,
        startDate: "2025-12-20",
        finishDate: "2025-12-23",
        manhours: "25.00",
        weightPct: "2.00",
      },
      {
        activityCode: "A1610",
        name: "External Plaster / Paint Touch-ups",
        order: 72,
        durationDays: 4,
        startDate: "2025-12-24",
        finishDate: "2025-12-27",
        manhours: "25.00",
        weightPct: "2.00",
      },
      {
        activityCode: "A1620",
        name: "Paving / Walkways",
        order: 73,
        durationDays: 4,
        startDate: "2025-12-28",
        finishDate: "2025-12-31",
        manhours: "40.00",
        weightPct: "3.00",
      },
      {
        activityCode: "A1630",
        name: "Final Cleaning & Demobilization",
        order: 74,
        durationDays: 2,
        startDate: "2026-01-06",
        finishDate: "2026-01-07",
        manhours: "20.00",
        weightPct: "1.00",
      },
      {
        activityCode: "A1640",
        name: "Final Inspection & Handover Docs",
        order: 75,
        durationDays: 2,
        startDate: "2026-01-07",
        finishDate: "2026-01-08",
        manhours: "30.00",
        weightPct: "2.00",
      },
    ]);

  const inserted = { projectId: project.id };

  return NextResponse.json({ ok: true, inserted });
}
