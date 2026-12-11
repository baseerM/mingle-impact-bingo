import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Mingle home">
      <span className="brand-symbol">
        <Sparkles size={23} />
      </span>
      mingle<span className="brand-dot">.</span>
    </Link>
  );
}
export function Header() {
  return (
    <header className="site-header wrap">
      <Brand />
      <nav className="desktop-nav" aria-label="Main navigation">
        <a href="/#how-it-works">How it works</a>
        <a href="/#who-its-for">Who it’s for</a>
      </nav>
      <Button asChild variant="outline" className="nav-cta">
        <Link to="/host">
          Host an event <ArrowUpRight size={16} />
        </Link>
      </Button>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="wrap site-footer">
      <Brand />
      <span>Less small talk. More real connections.</span>
      <span>Made for people, not profiles.</span>
    </footer>
  );
}
export function DemoNotice() {
  return (
    <div className="demo-notice">
      <span className="status-dot" /> Demo event · Changes stay in this visit. Shared events need
      your external project connected.
    </div>
  );
}
