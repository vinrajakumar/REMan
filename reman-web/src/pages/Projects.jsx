import { Download, Filter, Plus } from 'lucide-react';

export default function Projects() {
    return (
        <div className="content">
            <div className="topbar-actions" style={{ marginBottom: "24px", justifyContent: "flex-end" }}>
                <div style={{ display: "flex", background: "var(--color-background-secondary)", padding: "4px", borderRadius: "8px", gap: "4px" }}>
                    <button className="btn" style={{ background: "white", padding: "6px 12px", border: "1px solid var(--color-border-primary)" }}>List</button>
                    <button className="btn" style={{ background: "transparent", border: "none", padding: "6px 12px" }}>Board</button>
                    <button className="btn" style={{ background: "transparent", border: "none", padding: "6px 12px" }}>Calendar</button>
                </div>
            </div>

            <div className="card">
                <div className="section-header">
                    <div className="section-title">All Projects</div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn"><Filter size={14} /> Filter</button>
                        <button className="btn"><Download size={14} /> Export</button>
                    </div>
                </div>

                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Project</th>
                                <th>Client</th>
                                <th>Type</th>
                                <th>Value</th>
                                <th>Progress</th>
                                <th>Due date</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <strong>Elmwood Custom Home</strong><br />
                                    <span style={{ fontSize: "12px", color: "var(--color-text-tertiary)" }}>142 Elmwood Dr</span>
                                </td>
                                <td>Thompson family</td>
                                <td>New build</td>
                                <td>$580K</td>
                                <td>
                                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                        <div className="progress-bar" style={{ width: "60px" }}>
                                            <div className="progress-fill" style={{ width: "72%", background: "var(--teal-400)" }}></div>
                                        </div>
                                        <span style={{ fontSize: "11px" }}>72%</span>
                                    </div>
                                </td>
                                <td>Aug 15</td>
                                <td><span className="badge badge-active">Active</span></td>
                            </tr>
                            <tr>
                                <td>
                                    <strong>Riverside Addition</strong><br />
                                    <span style={{ fontSize: "12px", color: "var(--color-text-tertiary)" }}>88 River Rd</span>
                                </td>
                                <td>Garcia residence</td>
                                <td>Addition</td>
                                <td>$210K</td>
                                <td>
                                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                        <div className="progress-bar" style={{ width: "60px" }}>
                                            <div className="progress-fill" style={{ width: "45%", background: "var(--amber-400)" }}></div>
                                        </div>
                                        <span style={{ fontSize: "11px" }}>45%</span>
                                    </div>
                                </td>
                                <td>Sep 30</td>
                                <td><span className="badge badge-review">Review</span></td>
                            </tr>
                            <tr>
                                <td>
                                    <strong>Hillcrest New Build</strong><br />
                                    <span style={{ fontSize: "12px", color: "var(--color-text-tertiary)" }}>55 Hillcrest Ave</span>
                                </td>
                                <td>Chen family</td>
                                <td>New build</td>
                                <td>$920K</td>
                                <td>
                                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                        <div className="progress-bar" style={{ width: "60px" }}>
                                            <div className="progress-fill" style={{ width: "91%", background: "var(--blue-400)" }}></div>
                                        </div>
                                        <span style={{ fontSize: "11px" }}>91%</span>
                                    </div>
                                </td>
                                <td>May 20</td>
                                <td><span className="badge badge-active">Active</span></td>
                            </tr>
                            <tr>
                                <td>
                                    <strong>Lakewood Renovation</strong><br />
                                    <span style={{ fontSize: "12px", color: "var(--color-text-tertiary)" }}>301 Lake St</span>
                                </td>
                                <td>Park family</td>
                                <td>Renovation</td>
                                <td>$145K</td>
                                <td>
                                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                        <div className="progress-bar" style={{ width: "60px" }}>
                                            <div className="progress-fill" style={{ width: "28%", background: "var(--coral-400)" }}></div>
                                        </div>
                                        <span style={{ fontSize: "11px" }}>28%</span>
                                    </div>
                                </td>
                                <td>Jul 1</td>
                                <td><span className="badge badge-overdue">Delayed</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
