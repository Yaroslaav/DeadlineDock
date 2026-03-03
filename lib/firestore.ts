"use client";

import { db } from "@/lib/firebase";
import type { Task, Habit, Countdown } from "@/lib/types";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc
} from "firebase/firestore";

export function userPath(uid: string, coll: "tasks" | "habits" | "countdowns") {
  return collection(db, "users", uid, coll);
}

// -------- Tasks ----------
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
    priority: 3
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

// -------- Habits ----------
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
  // Update nested key
  await updateDoc(ref, {
    [`history.${dayKey}`]: done,
    updatedAt: Date.now()
  } as any);
}

export async function deleteHabit(uid: string, id: string) {
  const ref = doc(db, "users", uid, "habits", id);
  await deleteDoc(ref);
}

// -------- Countdowns ----------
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
