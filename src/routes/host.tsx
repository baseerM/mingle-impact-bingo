import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ArrowRight, Copy, Maximize, Minimize, Users, Link2, Trophy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/mingle/layout";
import { useDemo } from "@/components/mingle/context";
import { hasBingo, LOOKING_FOR, pageHead, eventImpact } from "@/lib/mingle";
export const Route = createFileRoute("/host")({
  head: () =>
    pageHead(
      "Host an event",
      "Bring people together with Human Bingo and see your event’s impact.",
    ),
  component: Host,
});
function Host() {
  const demo = useDemo();
  const [created, setCreated] = useState(false);
  const [tab, setTab] = useState("live");
  const [fullscreen, setFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const { counts, total, average, percent } = eventImpact(demo.people, demo.connections);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const url = `${origin}/join?code=${demo.joinCode ?? ""}`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setError("Could not copy the link. Please copy the join code shown below.");
    }
  }
  return (
    <div className={fullscreen ? "fullscreen-host" : ""}>
      <Header />
      <main className="app-main wrap">
        {!created || !demo.isHost ? (
          <div className="form-shell">
            <span className="eyebrow">BRING YOUR PEOPLE TOGETHER</span>
            <h1 className="app-title">Make your event mingle.</h1>
            <p className="subtext">A room full of strangers. A whole lot of possibility.</p>
            <form
              className="form-fields"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await demo.createEvent?.(name.trim());
                  setCreated(true);
                } catch {}
              }}
            >
              <label className="field">
                Event name
                <input
                  required
                  maxLength={80}
                  placeholder="e.g. Austin Founders Night"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <p className="form-note">
                Give your event a name. We’ll take care of the first hello.
              </p>
              <Button className="hero-button" type="submit" disabled={demo.loading}>
                Create event <ArrowRight size={17} />
              </Button>
              {demo.eventId && demo.isHost && (
                <Button variant="ghost" type="button" onClick={() => setCreated(true)}>
                  Open {demo.eventName}
                </Button>
              )}
              {demo.error && (
                <p role="alert" className="error-text">
                  {demo.error}
                </p>
              )}
            </form>
          </div>
        ) : (
          <>
            {demo.error && (
              <p role="alert" className="error-text">
                {demo.error}
              </p>
            )}
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="eyebrow">LET THE CONVERSATIONS BEGIN</span>
                <h1 className="app-title">{demo.eventName}</h1>
              </div>
              <Button
                variant="outline"
                size="icon"
                title={fullscreen ? "Exit presentation view" : "Presentation view"}
                aria-label={fullscreen ? "Exit presentation view" : "Presentation view"}
                onClick={() => setFullscreen(!fullscreen)}
              >
                {fullscreen ? <Minimize /> : <Maximize />}
              </Button>
            </div>
            <div className="tabs-row">
              <Button
                variant="ghost"
                className={tab === "live" ? "active" : ""}
                onClick={() => setTab("live")}
              >
                Live event
              </Button>
              <Button
                variant="ghost"
                className={tab === "impact" ? "active" : ""}
                onClick={() => setTab("impact")}
              >
                Your event’s impact
              </Button>
            </div>
            {counts.some((p) =>
              hasBingo(
                Object.fromEntries(
                  demo.connections.filter((c) => c.from === p.id).map((c) => [c.square, c.to]),
                ),
              ),
            ) && (
              <div className="bingo-celebration">
                🎉 Bingo!{" "}
                {
                  counts.find((p) =>
                    hasBingo(
                      Object.fromEntries(
                        demo.connections
                          .filter((c) => c.from === p.id)
                          .map((c) => [c.square, c.to]),
                      ),
                    ),
                  )?.name
                }{" "}
                made a whole row of connections.
              </div>
            )}
            {tab === "live" ? (
              <div className="dashboard-grid">
                <div className="qr-area">
                  <h2 className="live-heading justify-center">Scan in. Say hello.</h2>
                  <div className="qr-paper">
                    <QRCodeSVG value={url} size={220} level="M" />
                  </div>
                  <p className="subtext">Or enter the join code</p>
                  <div className="join-code">{demo.joinCode}</div>
                  <Button variant="outline" onClick={copy}>
                    {copied ? <Check /> : <Copy />}
                    {copied ? "Link copied" : "Copy join link"}
                  </Button>
                  {error && <p className="error-text">{error}</p>}

                  <Button asChild variant="link">
                    <Link to="/join" search={{ code: demo.joinCode ?? "" }}>
                      Join this event <ArrowRight />
                    </Link>
                  </Button>
                </div>
                <div>
                  <div className="stats">
                    <div className="stat">
                      <Users size={20} />
                      <strong>{demo.people.length}</strong>
                      <span>People joined</span>
                    </div>
                    <div className="stat">
                      <Link2 size={20} />
                      <strong>{total}</strong>
                      <span>Connections made</span>
                    </div>
                  </div>
                  <h2 className="live-heading">
                    <span className="status-dot" /> The room is connecting
                  </h2>
                  {demo.connections.length ? (
                    demo.connections
                      .slice()
                      .reverse()
                      .slice(0, 5)
                      .map((c) => (
                        <div className="feed-row" key={c.time}>
                          <Link2 size={16} />
                          <span>
                            {demo.people.find((p) => p.id === c.from)?.name} met{" "}
                            {demo.people.find((p) => p.id === c.to)?.name}
                          </span>
                          <small>Just now</small>
                        </div>
                      ))
                  ) : (
                    <p className="empty">
                      The first hello is the hardest. New connections will appear here.
                    </p>
                  )}
                  <h2 className="live-heading">
                    <Trophy size={19} /> Connection leaderboard
                  </h2>
                  {counts.slice(0, 5).map((p, i) => (
                    <div className="leaderboard-row" key={p.id}>
                      <span>{i + 1}</span>
                      <span className="person-avatar">
                        {p.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                      <span>{p.name}</span>
                      <strong>{p.count}</strong>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <p className="subtext">Every introduction is a little more impact.</p>
                <div className="stats impact-stats">
                  {[
                    ["Total attendees", demo.people.length],
                    ["Total connections", total],
                    ["Avg. connections / person", average.toFixed(1)],
                    ["Attendees with 3+ connections", `${percent}%`],
                  ].map(([label, value]) => (
                    <div className="stat" key={label}>
                      <strong>{value}</strong>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
                <h2 className="live-heading">What people are looking for</h2>
                <div className="chart">
                  {LOOKING_FOR.map((goal) => {
                    const count = demo.people.filter((p) => p.lookingFor === goal).length;
                    return (
                      <div key={goal} className="chart-row">
                        <span className="capitalize">{goal}</span>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{ width: `${(count / Math.max(1, demo.people.length)) * 100}%` }}
                          />
                        </div>
                        <span>{count}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
