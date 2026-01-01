"use client";

import { Dispatch, SetStateAction, useCallback, useEffect, useRef } from "react";
import { AgentLogEntry, Task } from "@/types";

const AGENT_INTERVAL_MS = 30_000; // run every 30 seconds for demonstration

const getTodayKey = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 10);
};

type AgentOptions = {
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  pushLog: (entry: Omit<AgentLogEntry, "id" | "timestamp">) => void;
};

export const useDailyReminderAgent = ({ tasks, setTasks, pushLog }: AgentOptions) => {
  const tasksRef = useRef<Task[]>(tasks);
  const lastCompletionRef = useRef<string | null>(null);
  const lastStatusRef = useRef<string>("");

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  const execute = useCallback(() => {
    const todayKey = getTodayKey();
    const currentTasks = tasksRef.current;

    if (!currentTasks.length) {
      if (lastStatusRef.current !== `idle-${todayKey}`) {
        pushLog({
          message: "Agent is idle. No tasks have been scheduled yet.",
          level: "warning",
        });
        lastStatusRef.current = `idle-${todayKey}`;
      }
      return;
    }

    const dueToday = currentTasks.filter(
      (task) => !task.completed && task.dueDate === todayKey,
    );
    const pendingReminders = dueToday.filter(
      (task) => !task.reminderHistory.includes(todayKey),
    );

    if (!dueToday.length) {
      if (lastCompletionRef.current !== todayKey) {
        pushLog({
          message: "All tasks for today are complete. Agent standing by for tomorrow.",
          level: "success",
        });
        lastCompletionRef.current = todayKey;
        lastStatusRef.current = "";
      }
      return;
    }

    if (!pendingReminders.length) {
      if (lastStatusRef.current !== `waiting-${todayKey}`) {
        pushLog({
          message: "Reminders for today's tasks already sent. Monitoring for updates.",
          level: "info",
        });
        lastStatusRef.current = `waiting-${todayKey}`;
      }
      return;
    }

    pendingReminders.forEach((task) => {
      pushLog({
        message: `Reminder: "${task.title}" is due today (${task.dueDate}).${
          task.notes ? ` Notes: ${task.notes}` : ""
        }`,
        level: "warning",
      });
    });

    setTasks((prev) => {
      const reminderMap = new Map(pendingReminders.map((task) => [task.id, task]));
      return prev.map((task) => {
        if (!reminderMap.has(task.id)) return task;
        return {
          ...task,
          reminderHistory: [...task.reminderHistory, todayKey],
        };
      });
    });

    lastStatusRef.current = "";
  }, [pushLog, setTasks]);

  useEffect(() => {
    execute();
  }, [execute, tasks]);

  useEffect(() => {
    const intervalId = window.setInterval(execute, AGENT_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [execute]);
};
