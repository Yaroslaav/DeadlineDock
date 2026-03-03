export type Task = {
  id: string;
  title: string;
  notes?: string;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
  dueAt?: number;
  startAt?: number;
  priority?: 1 | 2 | 3 | 4;
  important?: boolean;
  urgent?: boolean;
  categoryId?: string | null;
  tagIds?: string[];
};

export type Habit = {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  history: Record<string, boolean>;
};

export type Countdown = {
  id: string;
  title: string;
  targetAt: number;
  createdAt: number;
  updatedAt: number;
};

export type Category = {
  id: string;
  name: string;
  color?: string;
  createdAt: number;
  updatedAt: number;
};

export type Tag = {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
};
