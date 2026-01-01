"use client";

import { AgentLogEntry } from "@/types";

const levelLabel: Record<AgentLogEntry["level"], string> = {
  info: "Info",
  success: "Success",
  warning: "Alert",
};

type AgentLogProps = {
  entries: AgentLogEntry[];
  onClear: () => void;
};

export const AgentLog = ({ entries, onClear }: AgentLogProps) => {
  return (
    <div className="card log">
      <div className="log-header">
        <h2>Agent Activity</h2>
        <button type="button" className="secondary" onClick={onClear}>
          Clear log
        </button>
      </div>
      {entries.length === 0 ? (
        <p className="empty-message">The agent has not logged any events yet.</p>
      ) : (
        <ul className="log-list">
          {entries
            .slice()
            .sort((a, b) => b.timestamp - a.timestamp)
            .map((entry) => (
              <li key={entry.id} className={`log-item level-${entry.level}`}>
                <div>
                  <p className="message">{entry.message}</p>
                  <p className="timestamp">
                    {new Date(entry.timestamp).toLocaleString()}
                  </p>
                </div>
                <span className="badge">{levelLabel[entry.level]}</span>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
};
