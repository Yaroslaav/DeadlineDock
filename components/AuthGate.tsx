"use client";

import { useEffect, useMemo, useState } from "react";
import { auth } from "@/lib/firebase";
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from "firebase/auth";

export function AuthGate() {
  const [user, setUser] = useState<User | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    try {
      return onAuthStateChanged(auth, (u) => setUser(u));
    } catch (e: any) {
      setErr(e?.message ?? "Auth init failed. Add Firebase config to .env.local");
      return;
    }
  }, []);

  const label = useMemo(() => {
    if (err) return "Firebase not configured";
    if (!user) return "Sign in with Google";
    return "Sign out";
  }, [user, err]);

  async function onClick() {
    setErr(null);
    try {
      if (!user) {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      } else {
        await signOut(auth);
      }
    } catch (e: any) {
      setErr(e?.message ?? "Auth error");
    }
  }

  return (
    <div className="card">
      <div className="cardHeader">
        <div>
          <div className="hTitle">Account</div>
          <div className="small">
            {user ? user.email : (err ? "Add Firebase config to enable sync" : "Sign in to sync across devices")}
          </div>
        </div>
        <button className={"btn " + (user ? "" : "btnPrimary")} onClick={onClick}>
          {label}
        </button>
      </div>
      {err ? (
        <div className="cardBody">
          <div className="small" style={{ color: "var(--warn)" }}>
            {err}
          </div>
          <div className="small" style={{ marginTop: 8 }}>
            Fill <code>.env.local</code> using <code>.env.example</code>.
          </div>
        </div>
      ) : null}
    </div>
  );
}
