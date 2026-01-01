export type Task = {
  id: string;
  title: string;
  dueDate: string; // ISO string YYYY-MM-DD
  notes?: string;
  completed: boolean;
  reminderHistory: string[]; // stores ISO date strings when reminders were sent
};

export type AgentLogEntry = {
  id: string;
  timestamp: number;
  message: string;
  level: "info" | "success" | "warning";
};
