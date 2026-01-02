import { NextResponse } from "next/server";
import { db } from "@/db";
import { scheduleItems } from "@/db/schema";
import { asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db
    .select()
    .from(scheduleItems)
    .orderBy(asc(scheduleItems.order), asc(scheduleItems.id));
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = await req.json();
  const [created] = await db.insert(scheduleItems).values(body).returning();
  return NextResponse.json(created);
}
