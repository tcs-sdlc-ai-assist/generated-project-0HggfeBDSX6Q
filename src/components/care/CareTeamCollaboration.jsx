import React, { useState, useCallback } from 'react';
import { maskName } from '../../utils/PIIMaskingUtil';

const TEAM_MEMBERS = [
  { role: 'PCP', name: 'Dr. Sarah Chen', memberId: 'P001', specialty: 'Primary Care' },
  { role: 'Care Manager', name: 'CM Johnson', memberId: 'CM002', specialty: 'Care Management' },
  { role: 'Specialist', name: 'Dr. James Rodriguez', memberId: 'S003', specialty: 'Endocrinology' },
  { role: 'Member', name: 'Alice Johnson', memberId: 'M001', specialty: 'Patient' },
];

const INITIAL_TASKS = [
  { id: 't1', text: 'Complete annual HRA assessment', dueDate: '2024-07-15', completed: false },
  { id: 't2', text: 'Schedule follow-up with endocrinologist', dueDate: '2024-07-20', completed: false },
  { id: 't3', text: 'Review medication adherence report', dueDate: '2024-07-10', completed: true },
  { id: 't4', text: 'Update care plan goals for Q3', dueDate: '2024-07-25', completed: false },
];

function isOverdue(dueDate) {
  return new Date(dueDate) < new Date() && dueDate;
}

function isUpcoming(dueDate) {
  if (!dueDate) return false;
  const diff = new Date(dueDate) - new Date();
  return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000;
}

export function CareTeamCollaboration() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [newTask, setNewTask] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [toast, setToast] = useState(null);

  const toggleTask = useCallback((taskId) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  }, []);

  const addTask = useCallback(
    (e) => {
      e.preventDefault();
      if (!newTask.trim()) return;
      setTasks((prev) => [
        ...prev,
        {
          id: `t${Date.now()}`,
          text: newTask.trim(),
          dueDate: newDueDate || '',
          completed: false,
        },
      ]);
      setNewTask('');
      setNewDueDate('');
    },
    [newTask, newDueDate]
  );

  const handleSendMessage = useCallback(() => {
    setToast('Message sent to care team.');
    setTimeout(() => setToast(null), 4000);
  }, []);

  const overdueTasks = tasks.filter((t) => !t.completed && isOverdue(t.dueDate));
  const upcomingTasks = tasks.filter((t) => !t.completed && isUpcoming(t.dueDate));

  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-display text-2xl font-semibold text-text mb-4">Team Roster</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TEAM_MEMBERS.map((member) => (
            <div key={member.memberId} className="rounded-card bg-surface p-5 ring-1 ring-border">
              <div className="w-10 h-10 rounded-full bg-accent-fg text-accent flex items-center justify-center font-semibold text-sm mb-3">
                {member.role.charAt(0)}
              </div>
              <p className="font-medium text-text text-sm">{maskName(member.name, member.memberId)}</p>
              <p className="text-text-muted text-xs mt-1">{member.role}</p>
              <p className="text-text-muted text-xs">{member.specialty}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl font-semibold text-text mb-4">Tasks</h2>
        <div className="rounded-card bg-surface ring-1 ring-border overflow-hidden">
          <ul className="divide-y divide-border">
            {tasks.map((task) => (
              <li key={task.id} className="flex items-center gap-3 px-4 py-3 hover:bg-bg transition-colors">
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="shrink-0 w-5 h-5 rounded border-2 border-border flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 cursor-pointer transition-colors"
                  aria-label={task.completed ? `Mark "${task.text}" incomplete` : `Mark "${task.text}" complete`}
                >
                  {task.completed && (
                    <svg className="w-3 h-3 text-accent" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
                <span className={`flex-1 text-sm ${task.completed ? 'text-text-muted line-through' : 'text-text'}`}>
                  {task.text}
                </span>
                {task.dueDate && (
                  <span className={`text-xs shrink-0 ${isOverdue(task.dueDate) && !task.completed ? 'text-danger font-medium' : 'text-text-muted'}`}>
                    {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={addTask} className="mt-4 flex flex-wrap gap-3">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="New task..."
            className="flex-1 min-w-[200px] rounded-btn bg-surface ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            aria-label="New task description"
          />
          <input
            type="date"
            value={newDueDate}
            onChange={(e) => setNewDueDate(e.target.value)}
            className="rounded-btn bg-surface ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            aria-label="Due date"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
          >
            Add Task
          </button>
        </form>
      </section>

      <section>
        <h2 className="font-display text-2xl font-semibold text-text mb-4">Alerts</h2>
        <div className="space-y-3">
          {overdueTasks.length > 0 && (
            <div className="rounded-card bg-surface p-4 ring-1 ring-border border-l-4 border-danger">
              <p className="text-sm font-medium text-danger">Overdue Tasks</p>
              <ul className="mt-2 space-y-1">
                {overdueTasks.map((t) => (
                  <li key={t.id} className="text-sm text-text-muted">
                    {t.text} &mdash; due {new Date(t.dueDate).toLocaleDateString()}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {upcomingTasks.length > 0 && (
            <div className="rounded-card bg-surface p-4 ring-1 ring-border border-l-4 border-warning">
              <p className="text-sm font-medium text-warning">Upcoming Due Dates</p>
              <ul className="mt-2 space-y-1">
                {upcomingTasks.map((t) => (
                  <li key={t.id} className="text-sm text-text-muted">
                    {t.text} &mdash; due {new Date(t.dueDate).toLocaleDateString()}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {overdueTasks.length === 0 && upcomingTasks.length === 0 && (
            <div className="rounded-card bg-surface p-6 ring-1 ring-border text-center text-text-muted text-sm">
              No alerts at this time.
            </div>
          )}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSendMessage}
          className="inline-flex items-center justify-center rounded-btn bg-accent text-accent-fg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          Send Message
        </button>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-text text-bg px-4 py-3 rounded-btn shadow-lg ring-1 ring-border flex items-center gap-3 z-50" aria-live="polite">
          <svg className="w-5 h-5 text-accent shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm">{toast}</span>
        </div>
      )}
    </div>
  );
}
