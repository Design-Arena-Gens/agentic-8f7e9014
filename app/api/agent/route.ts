import { NextRequest } from "next/server";
import { receptionistRespond } from "@/lib/agent/assistant";
import { z } from "zod";

export const runtime = "nodejs";

const MessageSchema = z.object({
  message: z.string().min(1),
  sessionId: z.string().optional(),
  context: z
    .object({
      name: z.string().optional(),
      phone: z.string().optional(),
      serviceType: z.string().optional(),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = MessageSchema.safeParse(body);
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: "Invalid request", issues: parsed.error.flatten() }), {
        status: 400,
      });
    }
    const result = await receptionistRespond(parsed.data);
    return new Response(JSON.stringify(result), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Server error" }), { status: 500 });
  }
}

