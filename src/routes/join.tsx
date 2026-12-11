import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/mingle/layout";
import { useDemo } from "@/components/mingle/context";
import { LOOKING_FOR, type LookingFor, pageHead } from "@/lib/mingle";
export const Route = createFileRoute("/join")({
  validateSearch: (search: Record<string, unknown>): { code?: string } =>
    typeof search["code"] === "string" ? { code: search["code"] } : {},
  head: () => pageHead("Join an event", "Find your event and meet the people in the room."),
  component: Join,
});
function Join() {
  const search = Route.useSearch();
  const demo = useDemo();
  const navigate = useNavigate();
  const [code, setCode] = useState(search.code ?? "");
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [goal, setGoal] = useState<LookingFor>("friends");
  const [fact, setFact] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [error, setError] = useState("");
  const [eventName, setEventName] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Header />
      <main className="app-main wrap">
        <div className="form-shell">
          <span className="eyebrow">
            <Sparkles size={13} /> YOUR NEXT CONNECTION IS HERE
          </span>
          <h1 className="app-title">
            {step === 1 ? "Find your people." : "First, a little about you."}
          </h1>
          <p className="subtext">
            {step === 1 ? "Got a code? You’re one hello away." : `You’re joining ${eventName}.`}
          </p>
          {step === 1 ? (
            <form
              className="form-fields"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                setError("");
                try {
                  const name = await demo.lookup?.(code);
                  if (!name) throw new Error("Event not found");
                  setEventName(name);
                  setStep(2);
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Could not find your event.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              <label className="field">
                Event code
                <input
                  required
                  autoCapitalize="characters"
                  maxLength={12}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Enter your join code"
                />
              </label>
              {error && (
                <p role="alert" className="error-text">
                  {error}
                </p>
              )}
              <Button className="hero-button" disabled={busy || demo.loading}>
                Find my event <ArrowRight />
              </Button>
            </form>
          ) : (
            <form
              className="form-fields"
              onSubmit={async (e) => {
                e.preventDefault();
                if (linkedin) {
                  try {
                    const url = new URL(linkedin);
                    if (
                      url.protocol !== "https:" ||
                      !["linkedin.com", "www.linkedin.com"].includes(url.hostname)
                    )
                      throw new Error();
                  } catch {
                    setError("Please use a valid https://www.linkedin.com profile link.");
                    return;
                  }
                }
                try {
                  await demo.join?.(code, {
                    id: "you",
                    name: name.trim(),
                    role: role.trim(),
                    lookingFor: goal,
                    funFact: fact.trim(),
                    ...(linkedin ? { linkedin } : {}),
                  });
                  navigate({ to: "/event" });
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Could not join this event.");
                }
              }}
            >
              <label className="field">
                Your name
                <input
                  required
                  maxLength={60}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="What should we call you?"
                />
              </label>
              <label className="field">
                What do you do?
                <input
                  required
                  maxLength={100}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Product designer, founder, curious human"
                />
              </label>
              <label className="field">
                What are you looking for?
                <select value={goal} onChange={(e) => setGoal(e.target.value as LookingFor)}>
                  {LOOKING_FOR.map((g) => (
                    <option value={g} key={g}>
                      {g[0]?.toUpperCase()}
                      {g.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                One fun fact
                <input
                  required
                  maxLength={160}
                  value={fact}
                  onChange={(e) => setFact(e.target.value)}
                  placeholder="Something that makes you, you."
                />
              </label>
              <label className="field">
                LinkedIn profile <span className="text-muted-foreground font-normal">Optional</span>
                <input
                  type="url"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://www.linkedin.com/in/you"
                />
              </label>
              {error && (
                <p role="alert" className="error-text">
                  {error}
                </p>
              )}
              <Button className="hero-button" disabled={busy || demo.loading}>
                Let’s mingle <ArrowRight />
              </Button>
              <Button variant="ghost" type="button" onClick={() => setStep(1)}>
                Back
              </Button>
              <p className="form-note">
                No email. No password. Your guest session stays on this device.
              </p>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
