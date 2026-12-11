import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { Check, Search, X, Users, ExternalLink, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/mingle/layout";
import { useDemo } from "@/components/mingle/context";
import { hasBingo, canFill, recommendations, pageHead, type Person } from "@/lib/mingle";
export const Route = createFileRoute("/event")({
  head: () => pageHead("Human Bingo", "A little game. A whole room of new connections."),
  component: Event,
});
function PersonCard({ person }: { person: Person }) {
  return (
    <article className="person-card">
      <div className="person-avatar">
        {person.name
          .split(" ")
          .map((n) => n[0])
          .join("")}
      </div>
      <div>
        <h3>{person.name}</h3>
        <p>{person.role}</p>
        <span className="person-tag">Looking for {person.lookingFor}</span>
        <p>{person.funFact}</p>
        {person.linkedin && (
          <a href={person.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn <ExternalLink size={12} />
          </a>
        )}
      </div>
    </article>
  );
}
function Event() {
  const demo = useDemo();
  const [tab, setTab] = useState("bingo");
  const prompts = demo.prompts;
  const [square, setSquare] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const celebrated = useRef(false);
  const bingo = hasBingo(demo.filled);
  useEffect(() => {
    if (bingo && !celebrated.current) {
      celebrated.current = true;
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        confetti({ particleCount: 140, spread: 90, origin: { y: 0.6 } });
    }
  }, [bingo]);
  useEffect(() => {
    if (square === null) return;
    const previous = document.activeElement;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSquare(null);
      if (e.key === "Tab") {
        const modal = document.querySelector(".person-modal");
        const controls = modal?.querySelectorAll<HTMLElement>("button,input");
        const first = controls?.[0];
        const last = controls?.[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("keydown", close);
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [square]);
  if (demo.loading && !demo.me)
    return (
      <>
        <Header />
        <main className="app-main wrap">
          <p className="subtext">Loading your event…</p>
        </main>
      </>
    );
  if (!demo.me)
    return (
      <>
        <Header />
        <main className="app-main wrap">
          <div className="form-shell">
            <h1 className="app-title">Your people are waiting.</h1>
            <p className="subtext">Join an event to get your Human Bingo card.</p>
            <Button asChild className="hero-button">
              <Link to="/join">
                Join an event <Users />
              </Link>
            </Button>
          </div>
        </main>
      </>
    );
  const matched = recommendations(demo.me, demo.people);
  const available = demo.people.filter(
    (p) =>
      p.id !== demo.me?.id &&
      !Object.values(demo.filled).includes(p.id) &&
      `${p.name} ${p.role}`.toLowerCase().includes(query.toLowerCase()),
  );
  const met = demo.people.filter((p) =>
    demo.connections.some(
      (c) => (c.from === demo.me?.id && c.to === p.id) || (c.to === demo.me?.id && c.from === p.id),
    ),
  );
  return (
    <>
      <Header />
      <main className="app-main wrap">
        {demo.error && (
          <p role="alert" className="error-text">
            {demo.error}
          </p>
        )}
        <span className="eyebrow">{demo.eventName}</span>
        <h1 className="app-title">Hey {demo.me.name.split(" ")[0]}, let’s mingle.</h1>
        <div className="tabs-row">
          <Button
            variant="ghost"
            className={tab === "bingo" ? "active" : ""}
            onClick={() => setTab("bingo")}
          >
            Human Bingo
          </Button>
          <Button
            variant="ghost"
            className={tab === "people" ? "active" : ""}
            onClick={() => setTab("people")}
          >
            People I Met <span className="ml-1">{met.length}</span>
          </Button>
          {demo.isHost && (
            <Button asChild variant="link">
              <Link to="/host">Host screen</Link>
            </Button>
          )}
        </div>
        {bingo && (
          <div className="bingo-celebration">
            <Trophy className="inline mr-2" />
            Bingo! A whole line of new connections.
          </div>
        )}
        {tab === "bingo" ? (
          <div className="bingo-layout">
            <section>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Human Bingo</span>
                <span>{Object.keys(demo.filled).length} / 16 connections</span>
              </div>
              <div className="bingo-word">
                {"BINGO".split("").map((c, i) => (
                  <span key={i}>{c}</span>
                ))}
              </div>
              <div className="bingo-grid">
                {prompts.map((prompt, i) => {
                  const filled = demo.filled[i];
                  const name = demo.people.find((p) => p.id === filled)?.name;
                  return (
                    <Button
                      key={prompt}
                      variant="ghost"
                      className={`bingo-cell ${filled ? "filled" : ""}`}
                      disabled={Boolean(filled)}
                      aria-label={`${prompt}${name ? `, matched with ${name}` : ""}`}
                      onClick={() => {
                        setQuery("");
                        setSquare(i);
                      }}
                    >
                      {filled && <Check size={15} />}
                      <span>{prompt}</span>
                      {name && <small>{name}</small>}
                    </Button>
                  );
                })}
              </div>
            </section>
            <aside>
              <h2 className="live-heading">
                People you should meet <SparklesIcon />
              </h2>
              {matched.length ? (
                matched.map((p) => <PersonCard person={p} key={p.id} />)
              ) : (
                <p className="empty">
                  No matches just yet. There’s a whole room of possibility on your card.
                </p>
              )}
            </aside>
          </div>
        ) : (
          <section>
            <h2 className="live-heading">The start of something good.</h2>
            {met.length ? (
              <div className="people-met">
                {met.map((p) => (
                  <PersonCard key={p.id} person={p} />
                ))}
              </div>
            ) : (
              <p className="empty">Your first connection is just a hello away.</p>
            )}
          </section>
        )}
      </main>
      {square !== null && (
        <div className="modal-backdrop" onClick={() => setSquare(null)}>
          <div
            className="person-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="picker-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-top">
              <h2 id="picker-title">Who did you meet?</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSquare(null)}
                aria-label="Close attendee list"
              >
                <X />
              </Button>
            </div>
            <p className="subtext">{prompts[square]}</p>
            <label className="relative">
              <Search size={16} className="absolute left-3 top-4 text-muted-foreground" />
              <input
                autoFocus
                aria-label="Search attendees"
                className="search-input pl-10"
                placeholder="Search names or roles"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            {demo.error && (
              <p role="alert" className="error-text">
                {demo.error}
              </p>
            )}
            <div className="picker-list">
              {available.map((p) => (
                <Button
                  className="picker-person"
                  key={p.id}
                  variant="ghost"
                  disabled={demo.loading}
                  onClick={async () => {
                    if (canFill(demo.filled, square, p.id)) {
                      try {
                        await demo.connect(square, p.id);
                        setSquare(null);
                      } catch {}
                    }
                  }}
                >
                  <span className="person-avatar">
                    {p.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                  <span>
                    {p.name}
                    <small>{p.role}</small>
                  </span>
                </Button>
              ))}
              {!available.length && (
                <p className="empty">No available attendees match that search.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
function SparklesIcon() {
  return <span className="text-accent">✦</span>;
}
