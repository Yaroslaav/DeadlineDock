"use client";

import { useEffect, useMemo, useState } from "react";
import { RequireSignIn } from "@/components/RequireSignIn";
import { useUser } from "@/components/useUser";
import type { Habit } from "@/lib/types";
import { addHabit, deleteHabit, listenHabits, setHabitDone } from "@/lib/firestore";
import { ymd } from "@/lib/date";

function calcStreak(history: Record<string, boolean>) {
  // streak for consecutive days ending today
  let streak = 0;
  let d = new Date();
  while (true) {
    const key = ymd(d);
    if (history?.[key]) {
      streak++;
      d.setDate(d.getDate() - 1);
      continue;
    }
    break;
  }
  return streak;
}

export default function HabitsPage() {
  const { user } = useUser();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [name, setName] = useState("");

  useEffect(() => {
    if (!user) return;
    return listenHabits(user.uid, setHabits);
  }, [user]);

  const todayKey = useMemo(() => ymd(new Date()), []);
  async function onAdd() {
    if (!user) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    await addHabit(user.uid, trimmed);
    setName("");
  }

  return (
    <RequireSignIn>
      <div className="card">
        <div className="cardHeader">
          <div>
            <h2 className="hTitle">Habits</h2>
            <div className="small">Daily check-ins with simple streak calculation.</div>
          </div>
          <span className="badge">{habits.length} habits</span>
        </div>

        <div className="cardBody">
          <div className="row">
            <input
              className="input"
              style={{ flex: 1, minWidth: 220 }}
              placeholder="New habit… (e.g., Study 30 min)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => (e.key === "Enter" ? onAdd() : null)}
            />
            <button className="btn btnPrimary" onClick={onAdd}>Add</button>
          </div>

          <hr className="sep" />

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {habits.map((h) => {
              const doneToday = !!h.history?.[todayKey];
              const streak = calcStreak(h.history ?? {});
              return (
                <div key={h.id} className="taskItem">
                  <div className="taskLeft">
                    <div
                      className={"checkbox " + (doneToday ? "checked" : "")}
                      onClick={() => user && setHabitDone(user.uid, h.id, todayKey, !doneToday)}
                      title="Toggle today"
                    >
                      {doneToday ? "✓" : ""}
                    </div>
                    <div>
                      <div style={{ fontSize: 14 }}>{h.name}</div>
                      <div className="small">Today: {doneToday ? "done" : "not yet"} • Streak: {streak} day(s)</div>
                    </div>
                  </div>
                  <button className="btn" onClick={() => user && deleteHabit(user.uid, h.id)}>Delete</button>
                </div>
              );
            })}
            {!habits.length ? <div className="small">No habits yet. Add one above.</div> : null}
          </div>
        </div>
      </div>
    </RequireSignIn>
  );
}
