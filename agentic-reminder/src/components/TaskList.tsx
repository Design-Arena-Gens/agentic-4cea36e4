"use client";

import { Task } from "@/types";

const describeStatus = (task: Task) => {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  const local = new Date(today.getTime() - offset * 60_000);
  const todayKey = local.toISOString().slice(0, 10);

  if (task.completed) {
    return { label: "Completed", tone: "success" as const };
  }

  if (task.dueDate === todayKey) {
    return { label: "Due today", tone: "warning" as const };
  }

  if (task.dueDate < todayKey) {
    return { label: "Overdue", tone: "danger" as const };
  }

  return { label: `Due ${task.dueDate}`, tone: "info" as const };
};

type TaskListProps = {
  tasks: Task[];
  onToggleComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
};

export const TaskList = ({ tasks, onToggleComplete, onDelete }: TaskListProps) => {
  if (!tasks.length) {
    return (
      <div className="card empty">
        <h2>Your task list is empty</h2>
        <p>Add a task to give the reminder agent something to do.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>Tasks</h2>
      <ul className="task-list">
        {tasks.map((task) => {
          const status = describeStatus(task);
          return (
            <li key={task.id} className={`task-item tone-${status.tone}`}>
              <div>
                <p className="title">{task.title}</p>
                <p className="meta">
                  <span className="status">{status.label}</span>
                  {task.notes && <span className="pipe" />}
                  {task.notes && <span className="notes">{task.notes}</span>}
                </p>
                {task.reminderHistory.length > 0 && (
                  <p className="history">
                    Reminded on: {task.reminderHistory.join(", ")}
                  </p>
                )}
              </div>
              <div className="actions">
                <button
                  type="button"
                  onClick={() => onToggleComplete(task.id)}
                >
                  {task.completed ? "Reopen" : "Mark done"}
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={() => onDelete(task.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
