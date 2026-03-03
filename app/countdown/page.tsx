"use client";

import { useEffect, useState } from "react";
import { RequireSignIn } from "@/components/RequireSignIn";
import { useUser } from "@/components/useUser";
import type { Countdown } from "@/lib/types";
import { addCountdown, deleteCountdown, listenCountdowns } from "@/lib/firestore";
import { fmtDateTime } from "@/lib/date";
import { CountdownTicker } from "@/components/CountdownTicker";

export default function CountdownPage() {
  const { user } = useUser();
  const [items, setItems] = useState<Countdown[]>([]);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");

  useEffect(() => {
    if (!user) return;
    return listenCountdowns(user.uid, setItems);
  }, [user]);

  async function onAdd() {
    if (!user) return;
    const trimmed = title.trim();
    if (!trimmed || !target) return;
    const targetAt = new Date(target).getTime();
    if (Number.isNaN(targetAt)) return;
    await addCountdown(user.uid, trimmed, targetAt);
    setTitle("");
    setTarget("");
  }

  return (
    <RequireSignIn>
      <div className="card">
        <div className="cardHeader">
          <div>
            <h2 className="hTitle">Countdown</h2>
            <div className="small">Live ticking timers to your deadlines.</div>
          </div>
          <span className="badge">{items.length} timers</span>
        </div>

        <div className="cardBody">
          <div className="row">
            <input
              className="input"
              style={{ flex: 1, minWidth: 220 }}
              placeholder="Countdown title… (e.g., Exam)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => (e.key === "Enter" ? onAdd() : null)}
            />
            <input
              className="input"
              type="datetime-local"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
            <button className="btn btnPrimary" onClick={onAdd}>Add</button>
          </div>

          <hr className="sep" />

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {items.map((c) => (
              <div key={c.id} className="taskItem">
                <div className="taskLeft">
                  <div style={{ width: 18 }} />
                  <div>
                    <div style={{ fontSize: 14 }}>{c.title}</div>
                    <div className="small">Target: {fmtDateTime(c.targetAt)}</div>
                  </div>
                </div>

                <div className="row" style={{ alignItems: "center" }}>
                  <CountdownTicker targetAt={c.targetAt} />
                  <button className="btn" onClick={() => user && deleteCountdown(user.uid, c.id)}>Delete</button>
                </div>
              </div>
            ))}
            {!items.length ? <div className="small">No countdowns yet. Add one above.</div> : null}
          </div>
        </div>
      </div>
    </RequireSignIn>
  );
}
