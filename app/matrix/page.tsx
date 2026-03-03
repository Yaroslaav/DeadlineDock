"use client";

import { useEffect, useMemo, useState } from "react";
import { RequireSignIn } from "@/components/RequireSignIn";
import { useUser } from "@/components/useUser";
import type { Task } from "@/lib/types";
import { listenTasks, updateTask } from "@/lib/firestore";

type Quad = "do" | "schedule" | "delegate" | "delete";

function quadOf(t: Task): Quad {
  const imp = !!t.important;
  const urg = !!t.urgent;
  if (imp && urg) return "do";
  if (imp && !urg) return "schedule";
  if (!imp && urg) return "delegate";
  return "delete";
}

const quadMeta: Record<Quad, { title: string; hint: string }> = {
  do: { title: "Do (Important + Urgent)", hint: "Work on it now." },
  schedule: { title: "Schedule (Important, not Urgent)", hint: "Plan a time for it." },
  delegate: { title: "Delegate (Urgent, not Important)", hint: "Hand off / automate." },
  delete: { title: "Eliminate (Not Important, not Urgent)", hint: "Remove or minimize." }
};

export default function MatrixPage() {
  const { user } = useUser();
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (!user) return;
    return listenTasks(user.uid, setTasks);
  }, [user]);

  const groups = useMemo(() => {
    const g: Record<Quad, Task[]> = { do: [], schedule: [], delegate: [], delete: [] };
    for (const t of tasks.filter(t => !t.completed)) {
      g[quadOf(t)].push(t);
    }
    return g;
  }, [tasks]);

  async function moveTo(uid: string, t: Task, q: Quad) {
    const patch =
      q === "do" ? { important: true, urgent: true } :
      q === "schedule" ? { important: true, urgent: false } :
      q === "delegate" ? { important: false, urgent: true } :
      { important: false, urgent: false };
    await updateTask(uid, t.id, patch);
  }

  return (
    <RequireSignIn>
      <div className="card">
        <div className="cardHeader">
          <div>
            <h2 className="hTitle">Eisenhower Matrix</h2>
            <div className="small">Organize tasks by importance and urgency. (Original implementation)</div>
          </div>
          <span className="badge">{tasks.filter(t => !t.completed).length} active</span>
        </div>

        <div className="cardBody">
          <div className="grid2">
            {(Object.keys(quadMeta) as Quad[]).map((q) => (
              <div key={q} className="card">
                <div className="cardHeader">
                  <div>
                    <div className="hTitle">{quadMeta[q].title}</div>
                    <div className="small">{quadMeta[q].hint}</div>
                  </div>
                  <span className="badge">{groups[q].length}</span>
                </div>

                <div className="cardBody" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {groups[q].map((t) => (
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
                          <div className="small">Move to:</div>
                        </div>
                      </div>

                      <select
                        className="input"
                        value={q}
                        onChange={(e) => user && moveTo(user.uid, t, e.target.value as Quad)}
                        style={{ minWidth: 160 }}
                      >
                        <option value="do">Do</option>
                        <option value="schedule">Schedule</option>
                        <option value="delegate">Delegate</option>
                        <option value="delete">Eliminate</option>
                      </select>
                    </div>
                  ))}
                  {!groups[q].length ? <div className="small">No tasks here.</div> : null}
                </div>
              </div>
            ))}
          </div>

          <hr className="sep" />
          <div className="small">Tip: In Inbox you can toggle “Important” and “Urgent”; this page updates automatically.</div>
        </div>
      </div>
    </RequireSignIn>
  );
}
