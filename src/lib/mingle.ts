export const LOOKING_FOR = [
  "co-founder",
  "job",
  "hiring",
  "investors",
  "friends",
  "learning",
] as const;
export type LookingFor = (typeof LOOKING_FOR)[number];
export type Person = {
  id: string;
  name: string;
  role: string;
  lookingFor: LookingFor;
  funFact: string;
  linkedin?: string;
};
export const PROMPTS = [
  "Has started a company",
  "Speaks 3+ languages",
  "Has run a marathon",
  "Is looking for a co-founder",
  "Moved to Austin in the last year",
  "Has shipped an AI app",
  "Has lived in another country",
  "Plays an instrument",
  "Is hiring right now",
  "Has pitched to a VC",
  "Works remotely",
  "Has a side project",
  "Loves a good podcast",
  "Has volunteered this year",
  "Is learning something new",
  "Has a surprising hobby",
];
export const PEOPLE: Person[] = [
  {
    id: "sara",
    name: "Sara Chen",
    role: "Founder, Bloom",
    lookingFor: "co-founder",
    funFact: "I speak four languages.",
  },
  {
    id: "jake",
    name: "Jake Miller",
    role: "Product designer",
    lookingFor: "job",
    funFact: "Ran the Austin marathon.",
  },
  {
    id: "maya",
    name: "Maya Patel",
    role: "Engineering lead",
    lookingFor: "hiring",
    funFact: "I play jazz piano.",
  },
  {
    id: "alex",
    name: "Alex Rivera",
    role: "AI builder",
    lookingFor: "co-founder",
    funFact: "Built an app in a weekend.",
  },
  {
    id: "olivia",
    name: "Olivia Brooks",
    role: "Community manager",
    lookingFor: "friends",
    funFact: "Lived in five countries.",
  },
  {
    id: "noah",
    name: "Noah Williams",
    role: "Angel investor",
    lookingFor: "investors",
    funFact: "Amateur beekeeper.",
  },
  {
    id: "emma",
    name: "Emma Wilson",
    role: "Software engineer",
    lookingFor: "learning",
    funFact: "Learning to surf.",
  },
  {
    id: "liam",
    name: "Liam Davis",
    role: "Startup founder",
    lookingFor: "hiring",
    funFact: "I have a rescue greyhound.",
  },
  {
    id: "isabel",
    name: "Isabel Garcia",
    role: "Marketing strategist",
    lookingFor: "friends",
    funFact: "I make my own hot sauce.",
  },
  {
    id: "ethan",
    name: "Ethan Kim",
    role: "Frontend engineer",
    lookingFor: "job",
    funFact: "Competitive chess player.",
  },
  {
    id: "ava",
    name: "Ava Thompson",
    role: "Climate tech founder",
    lookingFor: "co-founder",
    funFact: "Hiked the Pacific Crest Trail.",
  },
  {
    id: "leo",
    name: "Leo Martin",
    role: "Venture partner",
    lookingFor: "investors",
    funFact: "Collector of vintage cameras.",
  },
  {
    id: "zoe",
    name: "Zoe Lewis",
    role: "UX researcher",
    lookingFor: "learning",
    funFact: "I teach pottery.",
  },
  {
    id: "ben",
    name: "Ben Scott",
    role: "Independent developer",
    lookingFor: "co-founder",
    funFact: "A remote worker for six years.",
  },
  {
    id: "lucy",
    name: "Lucy Taylor",
    role: "Talent lead",
    lookingFor: "hiring",
    funFact: "I foster kittens.",
  },
  {
    id: "max",
    name: "Max Johnson",
    role: "Data scientist",
    lookingFor: "learning",
    funFact: "My side project is a music app.",
  },
];
export function hasBingo(filled: Record<number, string>) {
  const lines = [
    ...Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => r * 4 + c)),
    ...Array.from({ length: 4 }, (_, c) => Array.from({ length: 4 }, (_, r) => r * 4 + c)),
    [0, 5, 10, 15],
    [3, 6, 9, 12],
  ];
  return lines.some((line) => line.every((i) => Boolean(filled[i])));
}
export function canFill(filled: Record<number, string>, square: number, person: string) {
  return square >= 0 && square < 16 && !filled[square] && !Object.values(filled).includes(person);
}
export function recommendations(me: Person, people: Person[]) {
  const match: LookingFor =
    me.lookingFor === "job" ? "hiring" : me.lookingFor === "hiring" ? "job" : me.lookingFor;
  return people.filter((p) => p.id !== me.id && p.lookingFor === match).slice(0, 3);
}
export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = copy[i];
    const b = copy[j];
    if (a !== undefined && b !== undefined) {
      copy[i] = b;
      copy[j] = a;
    }
  }
  return copy;
}
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} · Mingle` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · Mingle` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

export function eventImpact(people: Person[], connections: { from: string; to: string }[]) {
  const unique = new Map<string, { from: string; to: string }>();
  for (const c of connections) unique.set([c.from, c.to].sort().join(":"), c);
  const pairs = [...unique.values()];
  const counts = people
    .map((p) => ({
      ...p,
      count: new Set(
        pairs
          .filter((c) => c.from === p.id || c.to === p.id)
          .map((c) => (c.from === p.id ? c.to : c.from)),
      ).size,
    }))
    .sort((a, b) => b.count - a.count);
  return {
    counts,
    total: pairs.length,
    average: people.length ? (pairs.length * 2) / people.length : 0,
    percent: people.length
      ? Math.round((counts.filter((p) => p.count >= 3).length / people.length) * 100)
      : 0,
  };
}
