"use client";

import { useEffect, useMemo, useState } from "react";
import { RequireSignIn } from "@/components/RequireSignIn";
import { useUser } from "@/components/useUser";
import type { Task } from "@/lib/types";
import { addTask, deleteTask, listenTasks, updateTask } from "@/lib/firestore";
import { fmtDate } from "@/lib/date";

export default function InboxPage() {
  const { user } = useUser();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState<string>("");

  useEffect(() => {
    if (!user) return;
    return listenTasks(user.uid, setTasks);
  }, [user]);

  const openTasks = useMemo(() => tasks.filter(t => !t.completed), [tasks]);
  const doneTasks = useMemo(() => tasks.filter(t => t.completed), [tasks]);

  async function onAdd() {
    if (!user) return;
    const trimmed = title.trim();
    if (!trimmed) return;
    const dueAt = due ? new Date(due).getTime() : undefined;
    await addTask(user.uid, trimmed, dueAt);
    setTitle("");
    setDue("");
  }

  return (
    <RequireSignIn>
      <div className="card">
        <div className="cardHeader">
          <div>
            <h2 className="hTitle">Inbox</h2>
            <div className="small">Capture tasks fast. Add due date if you want deadlines.</div>
          </div>
          <span className="badge">{openTasks.length} open</span>
        </div>

        <div className="cardBody">
          <div className="row">
            <input
              className="input"
              style={{ flex: 1, minWidth: 220 }}
              placeholder="New task…"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => (e.key === "Enter" ? onAdd() : null)}
            />
            <input
              className="input"
              type="datetime-local"
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />
            <button className="btn btnPrimary" onClick={onAdd}>Add</button>
          </div>

          <hr className="sep" />

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {openTasks.map((t) => (
              <div key={t.id} className="taskItem">
                <div className="taskLeft">
                  <div
                    className={"checkbox " + (t.completed ? "checked" : "")}
                    onClick={() => user && updateTask(user.uid, t.id, { completed: !t.completed })}
                    title="Toggle complete"
                  >
                    {t.completed ? "✓" : ""}
                  </div>
                  <div>
                    <div style={{ fontSize: 14 }}>{t.title}</div>
                    <div className="small">
                      Due: {fmtDate(t.dueAt ?? undefined)} • Important: {t.important ? "yes" : "no"} • Urgent: {t.urgent ? "yes" : "no"}
                    </div>
                  </div>
                </div>

                <div className="row" style={{ gap: 8 }}>
                  <button className="btn" onClick={() => user && updateTask(user.uid, t.id, { important: !t.important })}>
                    {t.important ? "★ Important" : "☆ Important"}
                  </button>
                  <button className="btn" onClick={() => user && updateTask(user.uid, t.id, { urgent: !t.urgent })}>
                    {t.urgent ? "⚡ Urgent" : "⚪ Urgent"}
                  </button>
                  <button className="btn" onClick={() => user && deleteTask(user.uid, t.id)} style={{ borderColor: "rgba(251,113,133,.35)" }}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {!openTasks.length ? <div className="small">No open tasks. Add one above.</div> : null}
          </div>

          {doneTasks.length ? (
            <>
              <hr className="sep" />
              <div className="small" style={{ marginBottom: 8 }}>Completed</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {doneTasks.slice(0, 10).map((t) => (
                  <div key={t.id} className="taskItem" style={{ opacity: 0.75 }}>
                    <div className="taskLeft">
                      <div className={"checkbox checked"} onClick={() => user && updateTask(user.uid, t.id, { completed: false })}>✓</div>
                      <div>
                        <div style={{ fontSize: 14, textDecoration: "line-through" }}>{t.title}</div>
                        <div className="small">Due: {fmtDate(t.dueAt ?? undefined)}</div>
                      </div>
                    </div>
                    <button className="btn" onClick={() => user && deleteTask(user.uid, t.id)}>Delete</button>
                  </div>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </RequireSignIn>
  );
}
