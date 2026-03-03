"use client";

import { db } from "@/lib/firebase";
import type { Task, Habit, Countdown, Category, Tag } from "@/lib/types";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc
} from "firebase/firestore";

export function userPath(
  uid: string,
  coll: "tasks" | "habits" | "countdowns" | "categories" | "tags"
) {
  return collection(db, "users", uid, coll);
}

export function listenTasks(uid: string, cb: (tasks: Task[]) => void) {
  const q = query(userPath(uid, "tasks"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const tasks: Task[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
    cb(tasks);
  });
}

export async function addTask(uid: string, title: string, dueAt?: number) {
  const now = Date.now();
  await addDoc(userPath(uid, "tasks"), {
    title: title.trim(),
    completed: false,
    createdAt: now,
    updatedAt: now,
    dueAt: dueAt ?? null,
    important: false,
    urgent: false,
    priority: 3,
    categoryId: null,
    tagIds: []
  });
}

export async function updateTask(uid: string, id: string, patch: Partial<Task>) {
  const ref = doc(db, "users", uid, "tasks", id);
  await updateDoc(ref, { ...patch, updatedAt: Date.now() } as any);
}

export async function deleteTask(uid: string, id: string) {
  const ref = doc(db, "users", uid, "tasks", id);
  await deleteDoc(ref);
}

export function listenHabits(uid: string, cb: (habits: Habit[]) => void) {
  const q = query(userPath(uid, "habits"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const habits: Habit[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
    cb(habits);
  });
}

export async function addHabit(uid: string, name: string) {
  const now = Date.now();
  await addDoc(userPath(uid, "habits"), {
    name: name.trim(),
    createdAt: now,
    updatedAt: now,
    history: {}
  });
}

export async function setHabitDone(uid: string, id: string, dayKey: string, done: boolean) {
  const ref = doc(db, "users", uid, "habits", id);
  await updateDoc(ref, {
    [`history.${dayKey}`]: done,
    updatedAt: Date.now()
  } as any);
}

export async function deleteHabit(uid: string, id: string) {
  const ref = doc(db, "users", uid, "habits", id);
  await deleteDoc(ref);
}

export function listenCountdowns(uid: string, cb: (items: Countdown[]) => void) {
  const q = query(userPath(uid, "countdowns"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const items: Countdown[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
    cb(items);
  });
}

export async function addCountdown(uid: string, title: string, targetAt: number) {
  const now = Date.now();
  await addDoc(userPath(uid, "countdowns"), {
    title: title.trim(),
    targetAt,
    createdAt: now,
    updatedAt: now
  });
}

export async function deleteCountdown(uid: string, id: string) {
  const ref = doc(db, "users", uid, "countdowns", id);
  await deleteDoc(ref);
}

export function listenCategories(uid: string, cb: (items: Category[]) => void) {
  const q = query(userPath(uid, "categories"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const items: Category[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
    cb(items);
  });
}

export async function addCategory(uid: string, name: string) {
  const now = Date.now();
  await addDoc(userPath(uid, "categories"), {
    name: name.trim(),
    createdAt: now,
    updatedAt: now
  });
}

export async function deleteCategory(uid: string, id: string) {
  const ref = doc(db, "users", uid, "categories", id);
  await deleteDoc(ref);
}

export function listenTags(uid: string, cb: (items: Tag[]) => void) {
  const q = query(userPath(uid, "tags"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const items: Tag[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
    cb(items);
  });
}

export async function addTag(uid: string, name: string) {
  const now = Date.now();
  await addDoc(userPath(uid, "tags"), {
    name: name.trim(),
    createdAt: now,
    updatedAt: now
  });
}

export async function deleteTag(uid: string, id: string) {
  const ref = doc(db, "users", uid, "tags", id);
  await deleteDoc(ref);
}
