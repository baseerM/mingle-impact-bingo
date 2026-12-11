import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Users,
  ScanLine,
  Sparkles,
  Check,
  Building2,
  Heart,
  Network,
  Zap,
  Command,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header, Footer } from "@/components/mingle/layout";
import { pageHead } from "@/lib/mingle";
import eventImage from "@/assets/mingle-event.jpg.asset.json";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Real people. Real connections.",
      "Mingle turns any meetup, conference, or company event into real connections, and shows organizers the proof.",
    ),
  component: Home,
});
function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <img
            className="hero-photo"
            src={eventImage.url}
            alt="People sharing a conversation at a lively startup event"
          />
          <div className="hero-inner wrap">
            <span className="eyebrow">
              <Sparkles size={12} /> A little less awkward. A lot more connected.
            </span>
            <h1>
              Stop standing
              <br />
              in the corner.
              <br />
              <span className="gradient-text">Start mingling.</span>
            </h1>
            <p className="hero-description">
              Mingle turns any meetup, conference, or company event into real connections, and shows
              organizers the proof.
            </p>
            <div className="hero-actions">
              <Button asChild className="hero-button">
                <Link to="/host">
                  Host an event <ArrowUpRight size={17} />
                </Link>
              </Button>
              <Button asChild variant="outline" className="hero-secondary">
                <Link to="/join">
                  <ScanLine size={17} /> Join an event
                </Link>
              </Button>
            </div>
            <div className="social-proof">
              <div className="avatar-stack">
                {["SC", "JM", "MP", "AR"].map((s) => (
                  <span key={s} className="tiny-avatar">
                    {s}
                  </span>
                ))}
              </div>
              <span>
                <span className="proof-bold">Good people. Great conversations.</span>
                <br />
                The best part of your next event.
              </span>
            </div>
            <div className="connection-toast">
              <span className="toast-icon">
                <Check size={18} />
              </span>
              <div>
                <strong>Sara just met Jake.</strong>
                <small>One conversation. A new connection.</small>
              </div>
              <Sparkles size={15} />
            </div>
            <div className="event-sticker">
              <span className="status-dot" /> Real connections start here.
            </div>
          </div>
        </section>
        <section className="trusted wrap" aria-label="Built for communities">
          <div className="trusted-label">
            FOR THE PEOPLE BRINGING
            <br />
            PEOPLE TOGETHER
          </div>
          <span className="partner">
            <Zap size={19} /> Startup meetups
          </span>
          <span className="partner">Company socials</span>
          <span className="partner">
            <Command size={19} /> Conferences
          </span>
          <span className="partner">
            <Network size={20} /> Communities
          </span>
        </section>
        <section id="how-it-works" className="section wrap">
          <div className="section-intro">
            <span className="eyebrow">THE ICE, OFFICIALLY BROKEN</span>
            <h2>A little game. A lot of possibility.</h2>
            <p>No awkward introductions. No another-app-to-download. Just people.</p>
          </div>
          <div className="steps">
            {[
              {
                icon: ScanLine,
                title: "Scan. Join. You’re in.",
                text: "One QR code brings everyone together. Add your name and a little about yourself.",
              },
              {
                icon: Sparkles,
                title: "Make the first move.",
                text: "Human Bingo gives you a reason to say hello. Find a match, share a story, fill a square.",
              },
              {
                icon: Users,
                title: "Leave with your people.",
                text: "Keep track of everyone you met. Turn “nice to meet you” into something that lasts.",
              },
            ].map((s, i) => (
              <article className="step" key={s.title}>
                <div className="step-number">0{i + 1} —</div>
                <div className="step-icon">
                  <s.icon size={21} />
                </div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="who-its-for" className="audience-band">
          <div className="section wrap">
            <div className="section-intro">
              <span className="eyebrow">EVERYONE HAS A REASON TO MINGLE</span>
              <h2>More than an event. An impact.</h2>
            </div>
            <div className="audience-grid">
              {[
                {
                  icon: Users,
                  label: "For Event Organizers",
                  title: "Prove your event created value.",
                  text: "See the connections happening in real time, and the impact long after the lights go out.",
                  to: "/host" as const,
                  cta: "Bring your event to life",
                },
                {
                  icon: Building2,
                  label: "For Companies",
                  title: "New faces. Familiar feeling.",
                  text: "Help new hires build their network fast. Make a room full of colleagues feel like a community.",
                  to: "/host" as const,
                  cta: "Connect your team",
                },
                {
                  icon: Heart,
                  label: "For Attendees",
                  title: "Leave with people, not just pizza.",
                  text: "Meet the co-founder, future teammate, or new friend you didn’t know was in the room.",
                  to: "/join" as const,
                  cta: "Find your people",
                },
              ].map((s) => (
                <article key={s.label} className="audience-card">
                  <s.icon size={23} />
                  <span className="audience-label">{s.label}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <Link to={s.to}>
                    {s.cta}
                    <ArrowRight size={14} />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="final-cta">
          <h2>
            Your next great connection
            <br />
            is already in the room.
          </h2>
          <p>Give everyone a reason to say hello.</p>
          <Button asChild className="hero-button">
            <Link to="/host">
              Let’s get people mingling <ArrowUpRight size={16} />
            </Link>
          </Button>
        </section>
      </main>
      <Footer />
    </>
  );
}
