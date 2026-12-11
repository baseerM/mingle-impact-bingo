import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { LOOKING_FOR } from "@/lib/mingle";
const id = z.string().uuid();
const input = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), name: z.string().trim().min(1).max(80) }),
  z.object({ action: z.literal("lookup"), code: z.string().trim().min(1).max(12) }),
  z.object({
    action: z.literal("join"),
    code: z.string().trim().min(1).max(12),
    name: z.string().trim().min(1).max(60),
    role: z.string().trim().min(1).max(100),
    goal: z.enum(LOOKING_FOR),
    fact: z.string().trim().min(1).max(160),
    linkedin: z.string().refine((v) => !v || /^https:\/\/(www\.)?linkedin\.com\//.test(v)),
  }),
  z.object({ action: z.literal("snapshot"), eventId: id }),
  z.object({
    action: z.literal("connect"),
    eventId: id,
    from: id,
    to: id,
    square: z.number().int().min(0).max(15),
  }),
]);
export const eventAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(input)
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    if (data.action === "create") {
      const result = await db
        .from("events")
        .insert({ name: data.name, host_user_id: context.userId })
        .select()
        .single();
      if (result.error) throw new Error("Could not create your event. Please try again.");
      return { event: result.data };
    }
    if (data.action === "lookup") {
      const result = await db.rpc("lookup_event", { code: data.code });
      if (result.error) throw new Error("Could not find your event.");
      const event = result.data?.[0];
      if (!event) throw new Error("That code does not match an event.");
      return { event };
    }
    if (data.action === "join") {
      const result = await db.rpc("join_event", {
        code: data.code,
        attendee_name: data.name,
        attendee_role: data.role,
        goal: data.goal,
        fact: data.fact,
        linkedin_url: data.linkedin,
      });
      if (result.error)
        throw new Error("Could not join this event. Check your details and try again.");
      const event = await db.rpc("lookup_event", { code: data.code });
      if (!event.data?.[0]) throw new Error("Event not found.");
      return { event: event.data[0] };
    }
    if (data.action === "connect") {
      const result = await db
        .from("connections")
        .insert({
          event_id: data.eventId,
          from_attendee: data.from,
          to_attendee: data.to,
          bingo_square: data.square,
        });
      if (result.error)
        throw new Error("This square or person is already used, or the connection is not allowed.");
      return { ok: true };
    }
    const event = await db.from("events").select().eq("id", data.eventId).single();
    if (event.error) throw new Error("This event is not available to you. Join using its code.");
    const people = [];
    const connections = [];
    for (let offset = 0; ; offset += 500) {
      const r = await db
        .from("attendees")
        .select()
        .eq("event_id", data.eventId)
        .order("id")
        .range(offset, offset + 499);
      if (r.error) throw new Error("Could not load attendees.");
      people.push(...r.data);
      if (r.data.length < 500) break;
    }
    for (let offset = 0; ; offset += 500) {
      const r = await db
        .from("connections")
        .select()
        .eq("event_id", data.eventId)
        .order("id")
        .range(offset, offset + 499);
      if (r.error) throw new Error("Could not load connections.");
      connections.push(...r.data);
      if (r.data.length < 500) break;
    }
    return {
      event: event.data,
      people,
      connections,
      userId: context.userId,
      isHost: event.data.host_user_id === context.userId,
    };
  });
