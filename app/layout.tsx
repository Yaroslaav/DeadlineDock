import "./globals.css";
import Link from "next/link";
import { AuthGate } from "@/components/AuthGate";

export const metadata = {
  title: "DeadlineDock",
  description: "Deadlines, tasks, matrix, habits and countdowns."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <aside className="sidebar">
            <div className="brand">
              <div className="brandMark" />
              <div>
                <h1>DeadlineDock</h1>
                <p className="small">Tasks • Calendar • Matrix</p>
              </div>
            </div>

            <nav className="nav">
              <Link href="/inbox">Inbox</Link>
              <Link href="/calendar">Calendar</Link>
              <Link href="/matrix">Eisenhower Matrix</Link>
              <Link href="/habits">Habits</Link>
              <Link href="/countdown">Countdown</Link>
              <Link href="/organize">Organize</Link>
            </nav>

            <div style={{ marginTop: 14 }}>
              <AuthGate />
              <p className="small" style={{ marginTop: 10, lineHeight: 1.35 }}>
                Tip: install as a PWA later for a phone-like experience.
              </p>
            </div>
          </aside>

          <main className="main">
            <div className="mobileTopBar">
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div className="brandMark" />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>DeadlineDock</div>
                  <div className="small">Mobile</div>
                </div>
              </div>
              <div className="mobileAuthCard" style={{ width: 220, maxWidth: "55vw" }}>
                <AuthGate />
              </div>
            </div>

            {children}
          </main>

          <nav className="mobileBottomNav">
            <Link href="/inbox">Inbox</Link>
            <Link href="/calendar">Cal</Link>
            <Link href="/matrix">Matrix</Link>
            <Link href="/organize">Tags</Link>
            <Link href="/habits">Habits</Link>
            <Link href="/countdown">Timer</Link>
          </nav>
        </div>
      </body>
    </html>
  );
}
