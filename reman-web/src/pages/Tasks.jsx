import { Plus, Check } from 'lucide-react';

export default function Tasks() {
    return (
        <div className="content">
            <div className="topbar-actions" style={{ marginBottom: "24px", justifyContent: "flex-end", display: "flex" }}>
                <button className="btn btn-primary"><Plus size={16} /> Add task</button>
            </div>

            <div className="card">
                <div style={{ display: "flex", gap: "24px", marginBottom: "20px", borderBottom: "1px solid var(--color-border-tertiary)" }}>
                    <div style={{ paddingBottom: "12px", color: "var(--amber-600)", borderBottom: "2px solid var(--amber-400)", fontWeight: "500", cursor: "pointer", fontSize: "14px" }}>All tasks (14)</div>
                    <div style={{ paddingBottom: "12px", color: "var(--color-text-secondary)", cursor: "pointer", fontSize: "14px" }}>My tasks (6)</div>
                    <div style={{ paddingBottom: "12px", color: "var(--color-text-secondary)", cursor: "pointer", fontSize: "14px" }}>Unassigned (6)</div>
                </div>

                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Task</th>
                                <th>Project</th>
                                <th>Assigned to</th>
                                <th>Due</th>
                                <th>Priority</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><div className="task-check"></div> Inspect Elmwood framing</div></td>
                                <td>Elmwood Custom Home</td>
                                <td>Marco Reyes</td>
                                <td>Today</td>
                                <td><span className="badge badge-overdue">High</span></td>
                                <td><span className="badge badge-review">In progress</span></td>
                            </tr>
                            <tr>
                                <td><div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><div className="task-check"></div> Send invoice #1048</div></td>
                                <td>Riverside Addition</td>
                                <td>Admin</td>
                                <td>Today</td>
                                <td><span className="badge badge-review">Medium</span></td>
                                <td><span className="badge badge-hold">Pending</span></td>
                            </tr>
                            <tr>
                                <td><div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><div className="task-check"></div> Schedule concrete pour</div></td>
                                <td>Lakewood Renovation</td>
                                <td>—</td>
                                <td>Today</td>
                                <td><span className="badge badge-overdue">High</span></td>
                                <td><span className="badge badge-overdue">Unassigned</span></td>
                            </tr>
                            <tr>
                                <td><div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><div className="task-check"></div> Electrical rough-in — Hillcrest</div></td>
                                <td>Hillcrest New Build</td>
                                <td>J. Electric (sub)</td>
                                <td>May 5</td>
                                <td><span className="badge badge-review">Medium</span></td>
                                <td><span className="badge badge-hold">Scheduled</span></td>
                            </tr>
                            <tr>
                                <td><div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><div className="task-check completed"><Check size={12} strokeWidth={3} /></div> <span style={{ textDecoration: 'line-through', color: 'var(--color-text-tertiary)' }}>Deliver lumber — Hillcrest</span></div></td>
                                <td>Hillcrest New Build</td>
                                <td>Crew B</td>
                                <td>May 3</td>
                                <td><span className="badge badge-active">Low</span></td>
                                <td><span className="badge badge-active">Completed</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
