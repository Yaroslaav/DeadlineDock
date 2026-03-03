"use client";

import { useEffect, useMemo, useState } from "react";
import { RequireSignIn } from "@/components/RequireSignIn";
import { useUser } from "@/components/useUser";
import type { Task, Category, Tag } from "@/lib/types";
import { addTask, deleteTask, listenCategories, listenTags, listenTasks, updateTask } from "@/lib/firestore";
import { fmtDate } from "@/lib/date";

export default function InboxPage() {
  const { user } = useUser();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState<string>("");
  const [filterCategoryId, setFilterCategoryId] = useState<string>("all");
  const [filterTagId, setFilterTagId] = useState<string>("all");

  useEffect(() => {
    if (!user) return;
    const u1 = listenTasks(user.uid, setTasks);
    const u2 = listenCategories(user.uid, setCategories);
    const u3 = listenTags(user.uid, setTags);
    return () => { u1(); u2(); u3(); };
  }, [user]);

  const openTasks = useMemo(() => {
    let list = tasks.filter((t) => !t.completed);
    if (filterCategoryId == "__none") list = list.filter((t) => !t.categoryId);
    else if (filterCategoryId !== "all") list = list.filter((t) => (t.categoryId ?? null) === filterCategoryId);
    if (filterTagId !== "all") list = list.filter((t) => (t.tagIds ?? []).includes(filterTagId));
    return list;
  }, [tasks, filterCategoryId, filterTagId]);

  const doneTasks = useMemo(() => tasks.filter((t) => t.completed), [tasks]);

  async function onAdd() {
    if (!user) return;
    const trimmed = title.trim();
    if (!trimmed) return;
    const dueAt = due ? new Date(due).getTime() : undefined;
    await addTask(user.uid, trimmed, dueAt);
    setTitle("");
    setDue("");
  }

  function categoryName(categoryId?: string | null) {
    if (!categoryId) return "No folder";
    return categories.find((c) => c.id === categoryId)?.name ?? "Unknown folder";
  }

  function selectedTagNames(task: Task) {
    const ids = task.tagIds ?? [];
    if (!ids.length) return "No tags";
    const names = ids
      .map((id) => tags.find((t) => t.id === id)?.name)
      .filter(Boolean)
      .map((x) => `#${x}`);
    return names.length ? names.join(", ") : "No tags";
  }

  return (
    <RequireSignIn>
      <div className="card">
        <div className="cardHeader">
          <div>
            <h2 className="hTitle">Inbox</h2>
            <div className="small">Tasks, folders, tags, and quick filters.</div>
          </div>
          <span className="badge">{openTasks.length} open</span>
        </div>

        <div className="cardBody">
          <div className="row">
            <input className="input" style={{ flex: 1, minWidth: 220 }} placeholder="New task..." value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => (e.key === "Enter" ? onAdd() : null)} />
            <input className="input" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
            <button className="btn btnPrimary" onClick={onAdd}>Add</button>
          </div>

          <div className="row" style={{ marginTop: 10 }}>
            <select className="input" value={filterCategoryId} onChange={(e) => setFilterCategoryId(e.target.value)}>
              <option value="all">All folders</option>
              <option value="__none">No folder</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>

            <select className="input" value={filterTagId} onChange={(e) => setFilterTagId(e.target.value)}>
              <option value="all">All tags</option>
              {tags.map((t) => <option key={t.id} value={t.id}>#{t.name}</option>)}
            </select>

            <a className="btn" href="/organize">Manage folders/tags</a>
          </div>

          <hr className="sep" />

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {openTasks.map((t) => (
              <div key={t.id} className="taskItem" style={{ alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <div className="taskLeft" style={{ alignItems: "flex-start" }}>
                    <div className={"checkbox " + (t.completed ? "checked" : "")} onClick={() => user && updateTask(user.uid, t.id, { completed: !t.completed })} title="Toggle complete">
                      {t.completed ? "✓" : ""}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, marginBottom: 4 }}>{t.title}</div>
                      <div className="small">
                        Due: {fmtDate(t.dueAt ?? undefined)} • Folder: {categoryName(t.categoryId)} • Tags: {selectedTagNames(t)}
                      </div>

                      <div className="row" style={{ gap: 8, marginTop: 10, alignItems: "center" }}>
                        <button className="btn" onClick={() => user && updateTask(user.uid, t.id, { important: !t.important })}>
                          {t.important ? "★ Important" : "☆ Important"}
                        </button>
                        <button className="btn" onClick={() => user && updateTask(user.uid, t.id, { urgent: !t.urgent })}>
                          {t.urgent ? "⚡ Urgent" : "⚪ Urgent"}
                        </button>
                        <select className="input" value={t.categoryId ?? ""} onChange={(e) => user && updateTask(user.uid, t.id, { categoryId: e.target.value || null })} style={{ minWidth: 150 }} title="Folder">
                          <option value="">No folder</option>
                          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>

                      <div className="row" style={{ gap: 6, marginTop: 10 }}>
                        {tags.map((tag) => {
                          const active = (t.tagIds ?? []).includes(tag.id);
                          return (
                            <button
                              key={tag.id}
                              className={"btn " + (active ? "btnPrimary" : "")}
                              onClick={() => {
                                if (!user) return;
                                const cur = new Set(t.tagIds ?? []);
                                if (cur.has(tag.id)) cur.delete(tag.id);
                                else cur.add(tag.id);
                                updateTask(user.uid, t.id, { tagIds: Array.from(cur) });
                              }}
                              title="Toggle tag"
                            >
                              #{tag.name}
                            </button>
                          );
                        })}
                        {!tags.length ? <span className="small">No tags created yet.</span> : null}
                      </div>
                    </div>
                  </div>
                </div>

                <button className="btn" onClick={() => user && deleteTask(user.uid, t.id)} style={{ borderColor: "rgba(251,113,133,.35)" }}>
                  Delete
                </button>
              </div>
            ))}
            {!openTasks.length ? <div className="small">No open tasks matching filters.</div> : null}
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
                        <div className="small">
                          Due: {fmtDate(t.dueAt ?? undefined)} • Folder: {categoryName(t.categoryId)} • Tags: {selectedTagNames(t)}
                        </div>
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
