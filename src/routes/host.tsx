import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ArrowRight, Copy, Maximize, Minimize, Users, Link2, Trophy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header, DemoNotice } from "@/components/mingle/layout";
import { useDemo } from "@/components/mingle/context";
import { hasBingo, LOOKING_FOR, pageHead } from "@/lib/mingle";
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
  const counts = demo.people
    .map((p) => ({
      ...p,
      count: demo.connections.filter((c) => c.from === p.id || c.to === p.id).length,
    }))
    .sort((a, b) => b.count - a.count);
  const total = demo.connections.length;
  const url = typeof window === "undefined" ? "" : `${window.location.origin}/join?code=MINGLE`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setError("Could not copy the link. Your join code is MINGLE.");
    }
  }
  return (
    <div className={fullscreen ? "fullscreen-host" : ""}>
      <Header />
      <main className="app-main wrap">
        {!created ? (
          <div className="form-shell">
            <span className="eyebrow">BRING YOUR PEOPLE TOGETHER</span>
            <h1 className="app-title">Make your event mingle.</h1>
            <p className="subtext">A room full of strangers. A whole lot of possibility.</p>
            <form
              className="form-fields"
              onSubmit={(e) => {
                e.preventDefault();
                demo.setEventName(name.trim());
                setCreated(true);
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
                Shared events aren’t available until your external project is connected. You can
                preview the host screen now; this won’t create a real event.
              </p>
              <Button className="hero-button" type="submit">
                Preview event <ArrowRight size={17} />
              </Button>
              <Button
                variant="ghost"
                type="button"
                onClick={() => {
                  demo.setEventName("Austin Founders Night");
                  setCreated(true);
                }}
              >
                Explore a sample event
              </Button>
            </form>
          </div>
        ) : (
          <>
            <DemoNotice />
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
            {hasBingo(demo.filled) && (
              <div className="bingo-celebration">
                🎉 Bingo! {demo.me?.name} made a whole row of connections.
              </div>
            )}
            {tab === "live" ? (
              <div className="dashboard-grid">
                <div className="qr-area">
                  <h2 className="live-heading justify-center">Scan in. Say hello.</h2>
                  <div className="qr-paper">
                    <QRCodeSVG value={url || "MINGLE"} size={220} level="M" />
                  </div>
                  <p className="subtext">Or enter the join code</p>
                  <div className="join-code">MINGLE</div>
                  <Button variant="outline" onClick={copy}>
                    {copied ? <Check /> : <Copy />}
                    {copied ? "Link copied" : "Copy join link"}
                  </Button>
                  {error && <p className="error-text">{error}</p>}
                  <p className="form-note mt-5">Sample event · QR opens the demo join page.</p>
                  <Button asChild variant="link">
                    <Link to="/join" search={{ code: "MINGLE" }}>
                      Try the attendee experience <ArrowRight />
                    </Link>
                  </Button>
                </div>
                <div>
                  <div className="stats">
                    <div className="stat">
                      <Users size={20} />
                      <strong>{demo.people.length}</strong>
                      <span>Sample attendees</span>
                    </div>
                    <div className="stat">
                      <Link2 size={20} />
                      <strong>{total}</strong>
                      <span>Connections this visit</span>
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
                      The first hello is the hardest. Connections made in the attendee preview will
                      appear here.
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
                    ["Avg. connections / person", ((total * 2) / demo.people.length).toFixed(1)],
                    [
                      "Attendees with 3+ connections",
                      `${Math.round((counts.filter((p) => p.count >= 3).length / demo.people.length) * 100)}%`,
                    ],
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
                            style={{ width: `${(count / demo.people.length) * 100}%` }}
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
