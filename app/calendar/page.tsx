"use client";

import { useEffect, useMemo, useState } from "react";
import { RequireSignIn } from "@/components/RequireSignIn";
import { useUser } from "@/components/useUser";
import type { Task } from "@/lib/types";
import { listenTasks, updateTask } from "@/lib/firestore";
import { addDays, endOfMonth, fmtDate, startOfMonth } from "@/lib/date";

function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

export default function CalendarPage() {
  const { user } = useUser();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [cursor, setCursor] = useState<Date>(() => new Date());

  useEffect(() => {
    if (!user) return;
    return listenTasks(user.uid, setTasks);
  }, [user]);

  const { gridStart, days } = useMemo(() => {
    const start = startOfMonth(cursor);
    const end = endOfMonth(cursor);
    const startWeekDay = (start.getDay() + 6) % 7; // Monday=0
    const gridStart = addDays(start, -startWeekDay);
    const totalCells = 42; // 6 weeks
    const days = Array.from({ length: totalCells }, (_, i) => addDays(gridStart, i));
    return { gridStart, days };
  }, [cursor]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const t of tasks) {
      if (!t.dueAt) continue;
      const k = dayKey(new Date(t.dueAt));
      map.set(k, [...(map.get(k) ?? []), t]);
    }
    return map;
  }, [tasks]);

  const monthLabel = useMemo(() => cursor.toLocaleString(undefined, { month: "long", year: "numeric" }), [cursor]);

  return (
    <RequireSignIn>
      <div className="card">
        <div className="cardHeader">
          <div>
            <h2 className="hTitle">Calendar</h2>
            <div className="small">Month view based on task due dates.</div>
          </div>
          <div className="row">
            <button className="btn" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>←</button>
            <span className="badge">{monthLabel}</span>
            <button className="btn" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>→</button>
          </div>
        </div>

        <div className="cardBody">
          <div className="grid4">
            {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d) => (
              <div key={d} className="badge" style={{ textAlign: "center" }}>{d}</div>
            ))}
          </div>

          <div style={{ height: 10 }} />

          <div className="grid4" style={{ gridTemplateColumns: "repeat(7, 1fr)" }}>
            {days.map((d) => {
              const inMonth = d.getMonth() === cursor.getMonth();
              const k = dayKey(d);
              const items = tasksByDay.get(k) ?? [];
              return (
                <div key={k} className="card" style={{ padding: 10, minHeight: 110, background: inMonth ? "rgba(15,23,42,.55)" : "rgba(15,23,42,.25)" }}>
                  <div className="small" style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span>{d.getDate()}</span>
                    {items.length ? <span className="badge">{items.length}</span> : null}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {items.slice(0, 3).map((t) => (
                      <button
                        key={t.id}
                        className="btn"
                        style={{ textAlign: "left", padding: "8px 8px" }}
                        onClick={() => user && updateTask(user.uid, t.id, { completed: !t.completed })}
                        title="Click to toggle complete"
                      >
                        <div style={{ fontSize: 12, opacity: t.completed ? 0.6 : 1, textDecoration: t.completed ? "line-through" : "none" }}>
                          {t.title}
                        </div>
                      </button>
                    ))}
                    {items.length > 3 ? <div className="small">+{items.length - 3} more</div> : null}
                  </div>
                </div>
              );
            })}
          </div>

          <hr className="sep" />
          <div className="small">Tip: add due dates in Inbox. Calendar updates automatically.</div>
        </div>
      </div>
    </RequireSignIn>
  );
}
