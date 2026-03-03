"use client";

import { useUser } from "@/components/useUser";

export function RequireSignIn({ children }: { children: React.ReactNode }) {
  const { user, ready } = useUser();

  if (!ready) return <div className="card"><div className="cardBody">Loading…</div></div>;
  if (!user) {
    return (
      <div className="card">
        <div className="cardBody">
          <div style={{ fontSize: 16, marginBottom: 6 }}>Sign in to use DeadlineDock</div>
          <div className="small">Use the Google button in the left sidebar. Your data syncs per account.</div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
