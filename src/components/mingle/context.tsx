import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { PEOPLE, PROMPTS, shuffle, type Person } from "@/lib/mingle";
type Connection = { from: string; to: string; square: number; time: number };
type DemoState = {
  prompts: string[];
  eventName: string;
  setEventName: (v: string) => void;
  me: Person | null;
  setMe: (v: Person) => void;
  people: Person[];
  filled: Record<number, string>;
  connect: (square: number, id: string) => void;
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
