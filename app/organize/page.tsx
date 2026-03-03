"use client";

import { useEffect, useState } from "react";
import { RequireSignIn } from "@/components/RequireSignIn";
import { useUser } from "@/components/useUser";
import type { Category, Tag } from "@/lib/types";
import { addCategory, addTag, deleteCategory, deleteTag, listenCategories, listenTags } from "@/lib/firestore";

export default function OrganizePage() {
  const { user } = useUser();
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [catName, setCatName] = useState("");
  const [tagName, setTagName] = useState("");

  useEffect(() => {
    if (!user) return;
    const u1 = listenCategories(user.uid, setCategories);
    const u2 = listenTags(user.uid, setTags);
    return () => { u1(); u2(); };
  }, [user]);

  async function addCat() {
    if (!user) return;
    const v = catName.trim();
    if (!v) return;
    await addCategory(user.uid, v);
    setCatName("");
  }

  async function addT() {
    if (!user) return;
    const v = tagName.trim();
    if (!v) return;
    await addTag(user.uid, v);
    setTagName("");
  }

  return (
    <RequireSignIn>
      <div className="grid2">
        <div className="card">
          <div className="cardHeader">
            <div>
              <h2 className="hTitle">Folders</h2>
              <div className="small">Group tasks into folders/categories.</div>
            </div>
            <span className="badge">{categories.length}</span>
          </div>
          <div className="cardBody">
            <div className="row">
              <input className="input" style={{ flex: 1, minWidth: 200 }} placeholder="New folder..." value={catName} onChange={(e) => setCatName(e.target.value)} onKeyDown={(e) => (e.key === "Enter" ? addCat() : null)} />
              <button className="btn btnPrimary" onClick={addCat}>Add</button>
            </div>
            <hr className="sep" />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {categories.map((c) => (
                <div key={c.id} className="taskItem">
                  <div className="taskLeft">
                    <div style={{ width: 18 }} />
                    <div><div style={{ fontSize: 14 }}>{c.name}</div></div>
                  </div>
                  <button className="btn" onClick={() => user && deleteCategory(user.uid, c.id)}>Delete</button>
                </div>
              ))}
              {!categories.length ? <div className="small">No folders yet.</div> : null}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="cardHeader">
            <div>
              <h2 className="hTitle">Tags</h2>
              <div className="small">Label tasks with multiple tags.</div>
            </div>
            <span className="badge">{tags.length}</span>
          </div>
          <div className="cardBody">
            <div className="row">
              <input className="input" style={{ flex: 1, minWidth: 200 }} placeholder="New tag..." value={tagName} onChange={(e) => setTagName(e.target.value)} onKeyDown={(e) => (e.key === "Enter" ? addT() : null)} />
              <button className="btn btnPrimary" onClick={addT}>Add</button>
            </div>
            <hr className="sep" />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {tags.map((t) => (
                <div key={t.id} className="taskItem">
                  <div className="taskLeft">
                    <div style={{ width: 18 }} />
                    <div><div style={{ fontSize: 14 }}>#{t.name}</div></div>
                  </div>
                  <button className="btn" onClick={() => user && deleteTag(user.uid, t.id)}>Delete</button>
                </div>
              ))}
              {!tags.length ? <div className="small">No tags yet.</div> : null}
            </div>
          </div>
        </div>
      </div>
    </RequireSignIn>
  );
}
