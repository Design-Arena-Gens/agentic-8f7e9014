import { NextRequest } from "next/server";
import { z } from "zod";
import { createOrRescheduleAppointment, listAppointments } from "@/lib/calendar/custom";

export const runtime = "nodejs";

const CreateSchema = z.object({
  action: z.enum(["create", "reschedule", "cancel"]).default("create"),
  name: z.string(),
  phone: z.string(),
  serviceType: z.string(),
  datetime: z.string(), // ISO string
  appointmentId: z.string().optional()
});

export async function GET() {
  const items = await listAppointments();
  return new Response(JSON.stringify({ items }), { headers: { "Content-Type": "application/json" } });
}

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = CreateSchema.safeParse(json);
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: "Invalid request", issues: parsed.error.flatten() }), {
        status: 400
      });
    }
    const result = await createOrRescheduleAppointment(parsed.data);
    return new Response(JSON.stringify(result), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Server error" }), { status: 500 });
  }
}

