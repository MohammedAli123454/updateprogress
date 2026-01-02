import { NextResponse } from "next/server";
import { db } from "@/db";
import { scheduleItems } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  const body = await req.json();
  const progressPct =
    body.progressPct === null || body.progressPct === undefined || body.progressPct === ""
      ? null
      : String(body.progressPct);

  const [updated] = await db
    .update(scheduleItems)
    .set({ progressPct, updatedAt: new Date() })
    .where(eq(scheduleItems.id, id))
    .returning();

  return NextResponse.json(updated);
}

export async function DELETE(
  _: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  await db.delete(scheduleItems).where(eq(scheduleItems.id, id));
  return NextResponse.json({ ok: true });
}
