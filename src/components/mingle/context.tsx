import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { eventAction } from "@/lib/events.functions";
import { ensureAnonymousSession } from "@/lib/session";
import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { PEOPLE, PROMPTS, shuffle, type Person } from "@/lib/mingle";
type Connection = { from: string; to: string; square: number; time: number };
type DemoState = {
  eventId?: string;
  joinCode?: string;
  isHost?: boolean;
  loading?: boolean;
  error?: string;
  createEvent?: (name: string) => Promise<void>;
  lookup?: (code: string) => Promise<string>;
  join?: (code: string, person: Person) => Promise<void>;
  prompts: string[];
  eventName: string;
  setEventName: (v: string) => void;
  me: Person | null;
  setMe: (v: Person) => void;
  people: Person[];
  filled: Record<number, string>;
  connect: (square: number, id: string) => void | Promise<void>;
  connections: Connection[];
};
const Context = createContext<DemoState | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [prompts, setPrompts] = useState(PROMPTS);
  useEffect(() => {
    setPrompts(shuffle(PROMPTS));
  }, []);
  const [eventName, setEventName] = useState("Austin Founders Night");
  const [me, setMe] = useState<Person | null>(null);
  const [filled, setFilled] = useState<Record<number, string>>({});
  const [connections, setConnections] = useState<Connection[]>([]);
  return (
    <Context.Provider
      value={{
        prompts,
        eventName,
        setEventName,
        me,
        setMe,
        people: me ? [...PEOPLE, me] : PEOPLE,
        filled,
        connections,
        connect: (square, id) => {
          if (!me || filled[square] || Object.values(filled).includes(id)) return;
          setFilled((previous) => ({ ...previous, [square]: id }));
          setConnections((c) => [...c, { from: me.id, to: id, square, time: Date.now() }]);
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("Mingle context missing");
  return value;
}

export function EventProvider({ children }: { children: ReactNode }) {
  const call = useServerFn(eventAction);
  const client = useQueryClient();
  const [eventId, setEventId] = useState("");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setEventId(sessionStorage.getItem("mingle-event") ?? "");
    supabase.auth.getUser().then(({ data }) => setReady(Boolean(data.user)));
  }, []);
  const result = useQuery({
    queryKey: ["mingle-event", eventId],
    enabled: ready && Boolean(eventId),
    queryFn: async () => {
      const r = await call({ data: { action: "snapshot", eventId } });
      if (!("people" in r)) throw new Error("Could not load event");
      return r;
    },
  });
  const selectEvent = (id: string) => {
    setEventId(id);
    sessionStorage.setItem("mingle-event", id);
    setReady(true);
  };
  useEffect(() => {
    if (!ready || !eventId) return;
    const channel = supabase
      .channel(`mingle-${eventId}-${Math.random()}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "attendees", filter: `event_id=eq.${eventId}` },
        () => client.invalidateQueries({ queryKey: ["mingle-event", eventId] }),
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "attendees", filter: `event_id=eq.${eventId}` },
        () => client.invalidateQueries({ queryKey: ["mingle-event", eventId] }),
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "connections",
          filter: `event_id=eq.${eventId}`,
        },
        () => client.invalidateQueries({ queryKey: ["mingle-event", eventId] }),
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED")
          client.invalidateQueries({ queryKey: ["mingle-event", eventId] });
      });
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [ready, eventId, client]);
  const snapshot = result.data;
  const attendees = snapshot?.people ?? [];
  const people: Person[] = attendees.map((p) => ({
    id: p.id,
    name: p.name,
    role: p.role,
    lookingFor: p.looking_for as Person["lookingFor"],
    funFact: p.fun_fact,
    ...(p.linkedin ? { linkedin: p.linkedin } : {}),
  }));
  const own = attendees.find((p) => p.user_id === snapshot?.userId);
  const connections = (snapshot?.connections ?? []).map((c) => ({
    from: c.from_attendee,
    to: c.to_attendee,
    square: c.bingo_square,
    time: Date.parse(c.created_at),
  }));
  const filled: Record<number, string> = {};
  for (const c of connections) if (c.from === own?.id) filled[c.square] = c.to;
  async function run(data: Parameters<typeof call>[0]["data"]) {
    setBusy(true);
    setError("");
    try {
      await ensureAnonymousSession();
      setReady(true);
      const r = await call({ data });
      if ("event" in r) selectEvent(r.event.id);
      await client.invalidateQueries({ queryKey: ["mingle-event"] });
      return r;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
      throw e;
    } finally {
      setBusy(false);
    }
  }
  return (
    <Context.Provider
      value={{
        prompts: own ? own.prompt_order.map((n) => PROMPTS[n] ?? "Meet someone new") : PROMPTS,
        eventName: snapshot?.event?.name ?? "",
        setEventName: () => {},
        me: people.find((p) => p.id === own?.id) ?? null,
        setMe: () => {},
        people,
        filled,
        connections,
        connect: async (square, to) => {
          if (!own) return;
          await run({ action: "connect", eventId, from: own.id, to, square });
        },
        eventId,
        joinCode: snapshot?.event?.join_code ?? "",
        isHost: snapshot?.isHost ?? false,
        loading: result.isLoading || busy,
        error: error || (result.error?.message ?? ""),
        createEvent: async (name) => {
          await run({ action: "create", name });
        },
        lookup: async (code) => {
          await ensureAnonymousSession();
          const r = await call({ data: { action: "lookup", code } });
          if (!("event" in r)) throw new Error("Event not found");
          return r.event.name;
        },
        join: async (code, person) => {
          await run({
            action: "join",
            code,
            name: person.name,
            role: person.role,
            goal: person.lookingFor,
            fact: person.funFact,
            linkedin: person.linkedin ?? "",
          });
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
