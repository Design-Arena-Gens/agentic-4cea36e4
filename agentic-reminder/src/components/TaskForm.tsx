"use client";

import { FormEvent, useMemo, useState } from "react";

const isoToday = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  const local = new Date(today.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 10);
};

type TaskFormProps = {
  onCreate: (task: { title: string; dueDate: string; notes?: string }) => void;
};

export const TaskForm = ({ onCreate }: TaskFormProps) => {
  const defaultDate = useMemo(() => isoToday(), []);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState(defaultDate);
  const [notes, setNotes] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;

    onCreate({
      title: title.trim(),
      dueDate,
      notes: notes.trim() || undefined,
    });

    setTitle("");
    setDueDate(defaultDate);
    setNotes("");
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <h2>Add Task</h2>
      <label>
        Task title
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Prepare weekly report"
          required
        />
      </label>
      <label>
        Due date
        <input
          type="date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          required
        />
      </label>
      <label>
        Notes (optional)
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Add any context the agent should know"
          rows={3}
        />
      </label>
      <button type="submit">Create Task</button>
    </form>
  );
};
