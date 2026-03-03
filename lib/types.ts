export type Task = {
  id: string;
  title: string;
  notes?: string;
  completed: boolean;
  createdAt: number;
  updatedAt: number;

  dueAt?: number;      // unix ms
  startAt?: number;    // unix ms
  priority?: 1 | 2 | 3 | 4; // 1=high ... 4=low

  important?: boolean;
  urgent?: boolean;
};

export type Habit = {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  // Track completion by YYYY-MM-DD
  history: Record<string, boolean>;
};

export type Countdown = {
  id: string;
  title: string;
  targetAt: number; // unix ms
  createdAt: number;
  updatedAt: number;
};
