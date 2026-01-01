"use client";

import { useCallback, useMemo, useState } from "react";
import styles from "./page.module.css";
import { TaskForm } from "@/components/TaskForm";
import { TaskList } from "@/components/TaskList";
import { AgentLog } from "@/components/AgentLog";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useDailyReminderAgent } from "@/hooks/useDailyReminderAgent";
import { AgentLogEntry, Task } from "@/types";

const getLocalDateKey = (offsetDays = 0) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  now.setDate(now.getDate() + offsetDays);
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 10);
};

const createStarterTasks = (): Task[] => {
  const today = getLocalDateKey();
  const tomorrow = getLocalDateKey(1);

  return [
    {
      id: "starter-status-report",
      title: "Send daily status update",
      notes: "Include blockers and accomplishments.",
      dueDate: today,
      completed: false,
      reminderHistory: [],
    },
    {
      id: "starter-team-briefing",
      title: "Draft agenda for team briefing",
      notes: "Highlight critical issues and upcoming deadlines.",
      dueDate: tomorrow,
      completed: false,
      reminderHistory: [],
    },
  ];
};

const generateId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
};

export default function Home() {
  const starterTasks = useMemo(() => createStarterTasks(), []);
  const [tasks, setTasks] = usePersistentState<Task[]>(
    "agentic-reminder-tasks",
    starterTasks,
  );
  const [logEntries, setLogEntries] = useState<AgentLogEntry[]>([]);

  const pushLog = useCallback(
    ({ message, level }: Omit<AgentLogEntry, "id" | "timestamp">) => {
      setLogEntries((prev) => {
        const entry: AgentLogEntry = {
          id: generateId(),
          timestamp: Date.now(),
          message,
          level,
        };
        const next = [...prev, entry];
        return next.slice(-250);
      });
    },
    [],
  );

  const handleCreateTask = useCallback(
    ({ title, dueDate, notes }: { title: string; dueDate: string; notes?: string }) => {
      setTasks((prev) => [
        ...prev,
        {
          id: generateId(),
          title,
          dueDate,
          notes,
          completed: false,
          reminderHistory: [],
        },
      ]);
      pushLog({
        message: `Scheduled new task "${title}" for ${dueDate}.`,
        level: "info",
      });
    },
    [pushLog, setTasks],
  );

  const handleToggleComplete = useCallback(
    (taskId: string) => {
      const task = tasks.find((item) => item.id === taskId);
      setTasks((prev) =>
        prev.map((taskItem) =>
          taskItem.id === taskId
            ? {
                ...taskItem,
                completed: !taskItem.completed,
              }
            : taskItem,
        ),
      );

      if (task) {
        const nextCompleted = !task.completed;
        pushLog({
          message: nextCompleted
            ? `Marked task "${task.title}" complete.`
            : `Reopened task "${task.title}".`,
          level: nextCompleted ? "success" : "warning",
        });
      }
    },
    [pushLog, setTasks, tasks],
  );

  const handleDeleteTask = useCallback(
    (taskId: string) => {
      const task = tasks.find((item) => item.id === taskId);
      setTasks((prev) => prev.filter((taskItem) => taskItem.id !== taskId));
      if (task) {
        pushLog({
          message: `Deleted task "${task.title}".`,
          level: "warning",
        });
      }
    },
    [pushLog, setTasks, tasks],
  );

  const handleClearLog = useCallback(() => {
    setLogEntries([]);
  }, []);

  useDailyReminderAgent({ tasks, setTasks, pushLog });

  return (
    <div className={styles.page}>
      <div className={styles.wrapper}>
        <header className={styles.header}>
          <h1>Autonomous Reminder Agent</h1>
          <p>
            This agent inspects your task list, finds what is due today, and keeps
            nudging you until everything is handled.
          </p>
        </header>
        <div className={styles.dashboard}>
          <TaskForm onCreate={handleCreateTask} />
          <TaskList
            tasks={tasks}
            onToggleComplete={handleToggleComplete}
            onDelete={handleDeleteTask}
          />
          <AgentLog entries={logEntries} onClear={handleClearLog} />
        </div>
      </div>
    </div>
  );
}
