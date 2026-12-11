import { eventImpact } from "./mingle";
import { describe, it, expect } from "vitest";
import { hasBingo, canFill, recommendations, PEOPLE, PROMPTS, type Person } from "./mingle";
describe("Human Bingo", () => {
  it("has exactly 16 prompts", () => expect(PROMPTS).toHaveLength(16));
  it("allows a completed row", () =>
    expect(hasBingo({ 0: "a", 1: "b", 2: "c", 3: "d" })).toBe(true));
  it("allows a completed column", () =>
    expect(hasBingo({ 0: "a", 4: "b", 8: "c", 12: "d" })).toBe(true));
  it("allows both diagonals", () => {
    expect(hasBingo({ 0: "a", 5: "b", 10: "c", 15: "d" })).toBe(true);
    expect(hasBingo({ 3: "a", 6: "b", 9: "c", 12: "d" })).toBe(true);
  });
  it("does not celebrate an incomplete line", () =>
    expect(hasBingo({ 0: "a", 1: "b", 2: "c" })).toBe(false));
  it("allows each person only once per card", () =>
    expect(canFill({ 0: "sara" }, 1, "sara")).toBe(false));
  it("cannot overwrite a filled square", () =>
    expect(canFill({ 0: "sara" }, 0, "jake")).toBe(false));
});
describe("Matches", () => {
  const me: Person = { id: "me", name: "You", role: "Builder", lookingFor: "job", funFact: "Hi" };
  it("matches job seekers to hiring attendees", () =>
    expect(recommendations(me, PEOPLE).every((p) => p.lookingFor === "hiring")).toBe(true));
  it("returns at most three matches", () =>
    expect(recommendations({ ...me, lookingFor: "co-founder" }, PEOPLE)).toHaveLength(3));
  it("excludes self", () => expect(recommendations(me, [me])).toHaveLength(0));
});

describe("Event impact", () => {
  it("counts a mutual introduction once and distinct people for each attendee", () => {
    const result = eventImpact(PEOPLE.slice(0, 2), [
      { from: "sara", to: "jake" },
      { from: "jake", to: "sara" },
    ]);
    expect(result.total).toBe(1);
    expect(result.average).toBe(1);
    expect(result.counts.map((p) => p.count)).toEqual([1, 1]);
  });
  it("reports zero for an empty event", () => {
    expect(eventImpact([], [])).toMatchObject({ total: 0, average: 0, percent: 0 });
  });
  it("measures attendees with three distinct connections", () => {
    const result = eventImpact(PEOPLE.slice(0, 4), [
      { from: "sara", to: "jake" },
      { from: "sara", to: "maya" },
      { from: "sara", to: "alex" },
    ]);
    expect(result.percent).toBe(25);
  });
});
