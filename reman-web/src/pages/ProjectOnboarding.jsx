import { useState } from 'react';
import { Check, ClipboardList, Flag } from 'lucide-react';

export default function ProjectOnboarding() {
    const [tasks, setTasks] = useState({
        1: [
            { id: '1a', title: 'Assign project manager and foreman', done: false, owner: 'Marcus (owner)', day: 'Day 1' },
            { id: '1b', title: 'Create project folder structure', done: false, owner: 'Sofia (admin)', day: 'Day 1' },
            { id: '1c', title: 'Upload signed plans and specifications', done: false, owner: 'Sofia (admin)', day: 'Day 1' },
            { id: '1d', title: 'Send welcome message to VA Family', done: false, owner: 'Julia (PM)', day: 'Day 1' },
            { id: '1e', title: 'Confirm contract is signed by both parties', done: true, owner: 'Julia (PM)', day: 'Day 1' },
        ],
        2: [
            { id: '2a', title: 'Submit building permit application', done: false, owner: 'Julia (PM)', day: 'Day 2-3' },
            { id: '2b', title: 'Order long-lead materials', done: false, owner: 'Marco (foreman)', day: 'Day 2-3' },
            { id: '2c', title: 'Confirm subcontractor availability', done: false, owner: 'Marco (foreman)', day: 'Day 2-3' },
        ]
    });

    const toggleTask = (phaseId, taskId) => {
        setTasks(prev => {
            const p = prev[phaseId];
            const updated = p.map(t => t.id === taskId ? { ...t, done: !t.done } : t);
            return { ...prev, [phaseId]: updated };
        });
    };

    const getStats = () => {
        let done = 0;
        let total = 0;
        Object.values(tasks).forEach(phase => {
            total += phase.length;
            done += phase.filter(t => t.done).length;
        });
        return { done, total, pct: Math.round((done / total) * 100) };
    };

    const stats = getStats();

    return (
        <div className="content" style={{ maxWidth: "800px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "32px" }}>
                <div>
                    <h2 style={{ fontSize: "22px", color: "var(--color-text-primary)", fontWeight: "600", marginBottom: "4px" }}>First Home — VA Family</h2>
                    <div style={{ fontSize: "14px", color: "var(--color-text-secondary)" }}>Created today · Onboarding in progress</div>
                </div>
                <span className="badge badge-review">Setup phase</span>
            </div>

            <div style={{ marginBottom: "32px" }}>
                <div className="progress-bar" style={{ height: "6px", marginBottom: "8px" }}>
                    <div className="progress-fill" style={{ width: `${stats.pct}%`, background: "var(--teal-600)" }}></div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "var(--color-text-secondary)" }}>
                    <span>{stats.done} of {stats.total} tasks complete</span>
                    <span style={{ fontWeight: "600" }}>{stats.pct}%</span>
                </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", marginBottom: "40px" }}>
                <div className="card" style={{ padding: "16px" }}>
                    <div style={{ fontSize: "32px", fontWeight: "600", color: "var(--color-text-primary)" }}>{stats.done}</div>
                    <div style={{ fontSize: "13px", color: "var(--color-text-secondary)" }}>Completed</div>
                </div>
                <div className="card" style={{ padding: "16px" }}>
                    <div style={{ fontSize: "32px", fontWeight: "600", color: "var(--color-text-primary)" }}>{stats.total - stats.done}</div>
                    <div style={{ fontSize: "13px", color: "var(--color-text-secondary)" }}>Remaining</div>
                </div>
                <div className="card" style={{ padding: "16px" }}>
                    <div style={{ fontSize: "32px", fontWeight: "600", color: "var(--color-text-primary)" }}>{stats.total}</div>
                    <div style={{ fontSize: "13px", color: "var(--color-text-secondary)" }}>Total tasks</div>
                </div>
            </div>

            {/* Phase 1 */}
            <div style={{ marginBottom: "32px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                    <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "var(--coral-600)" }}></div>
                    <div style={{ fontSize: "16px", fontWeight: "600", color: "var(--color-text-primary)" }}>Day 1 — Internal setup</div>
                    <span className="badge badge-review" style={{ marginLeft: "auto" }}>Do today</span>
                </div>

                <div style={{ border: "1px solid var(--color-border-primary)", borderRadius: "8px", overflow: "hidden" }}>
                    {tasks[1].map(task => (
                        <div key={task.id} className="task-row" onClick={() => toggleTask(1, task.id)} style={{ cursor: "pointer", background: "white", padding: "16px", borderBottom: "1px solid var(--color-border-tertiary)" }}>
                            <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                                <div className={`task-check ${task.done ? 'completed' : ''}`}>
                                    {task.done && <Check size={12} strokeWidth={3} />}
                                </div>
                                <div style={{ flex: 1, textDecoration: task.done ? 'line-through' : 'none', color: task.done ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)', fontWeight: "500", fontSize: "14px" }}>
                                    {task.title}
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-end" }}>
                                    <span style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>{task.owner}</span>
                                    <span style={{ fontSize: "11px", background: "var(--coral-50)", color: "var(--coral-600)", padding: "2px 8px", borderRadius: "10px", fontWeight: "600" }}>{task.day}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Phase 2 */}
            <div style={{ marginBottom: "32px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                    <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "var(--amber-600)" }}></div>
                    <div style={{ fontSize: "16px", fontWeight: "600", color: "var(--color-text-primary)" }}>Day 2–3 — Permits & procurement</div>
                    <span className="badge badge-active" style={{ marginLeft: "auto" }}>This week</span>
                </div>

                <div style={{ border: "1px solid var(--color-border-primary)", borderRadius: "8px", overflow: "hidden" }}>
                    {tasks[2].map(task => (
                        <div key={task.id} className="task-row" onClick={() => toggleTask(2, task.id)} style={{ cursor: "pointer", background: "white", padding: "16px", borderBottom: "1px solid var(--color-border-tertiary)" }}>
                            <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                                <div className={`task-check ${task.done ? 'completed' : ''}`}>
                                    {task.done && <Check size={12} strokeWidth={3} />}
                                </div>
                                <div style={{ flex: 1, textDecoration: task.done ? 'line-through' : 'none', color: task.done ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)', fontWeight: "500", fontSize: "14px" }}>
                                    {task.title}
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-end" }}>
                                    <span style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>{task.owner}</span>
                                    <span style={{ fontSize: "11px", background: "var(--amber-50)", color: "var(--amber-800)", padding: "2px 8px", borderRadius: "10px", fontWeight: "600" }}>{task.day}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button className="btn btn-primary"><Flag size={14} /> Start construction phase</button>
            </div>

        </div>
    );
}
