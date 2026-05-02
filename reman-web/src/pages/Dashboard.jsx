import { Check } from 'lucide-react';

export default function Dashboard() {
    return (
        <div className="content">
            {/* Stats Row */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Active projects</div>
                    <div className="stat-value">8</div>
                    <div className="stat-delta up">+2 this month</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Revenue (YTD)</div>
                    <div className="stat-value">$1.24M</div>
                    <div className="stat-delta up">+18% vs last year</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Open invoices</div>
                    <div className="stat-value">$186K</div>
                    <div className="stat-delta warn">3 overdue</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Tasks due today</div>
                    <div className="stat-value">14</div>
                    <div className="stat-delta warn">6 unassigned</div>
                </div>
            </div>

            {/* Two Column Layout */}
            <div className="two-col">
                {/* Active Projects */}
                <div className="card">
                    <div className="section-header">
                        <div className="section-title">Active projects</div>
                        <span className="badge badge-active">8 ongoing</span>
                    </div>
                    <div className="project-list">

                        <ProjectRow
                            color="var(--teal-400)"
                            name="Elmwood Custom Home"
                            client="Thompson family"
                            progress={72}
                            badgeText="Active"
                            badgeClass="badge-active"
                        />
                        <ProjectRow
                            color="var(--amber-400)"
                            name="Riverside Addition"
                            client="Garcia residence"
                            progress={45}
                            badgeText="Review"
                            badgeClass="badge-review"
                        />
                        <ProjectRow
                            color="var(--coral-400)"
                            name="Lakewood Renovation"
                            client="Park family"
                            progress={28}
                            badgeText="Delayed"
                            badgeClass="badge-overdue"
                        />
                        <ProjectRow
                            color="var(--blue-400)"
                            name="Hillcrest New Build"
                            client="Chen family"
                            progress={91}
                            badgeText="Active"
                            badgeClass="badge-active"
                        />
                    </div>
                </div>

                {/* Tasks */}
                <div className="card">
                    <div className="section-header">
                        <div className="section-title">Tasks due today</div>
                        <span style={{ fontSize: "13px", color: "var(--color-text-tertiary)" }}>14 total</span>
                    </div>
                    <div className="task-list">

                        <TaskRow
                            title="Inspect Elmwood framing — final sign-off"
                            meta="Elmwood Custom Home · Marco (foreman)"
                            completed={false}
                            prioColor="var(--coral-400)"
                        />
                        <TaskRow
                            title="Send invoice #1048 to Garcia"
                            meta="Riverside Addition · Admin"
                            completed={false}
                            prioColor="var(--amber-400)"
                        />
                        <TaskRow
                            title="Deliver lumber — Hillcrest site"
                            meta="Hillcrest New Build · Crew B"
                            completed={true}
                            prioColor="var(--teal-400)"
                        />
                        <TaskRow
                            title="Schedule concrete pour — Lakewood"
                            meta="Lakewood Renovation · Unassigned"
                            completed={false}
                            prioColor="var(--coral-400)"
                        />
                    </div>
                </div>
            </div>

            {/* Full width card for Activity */}
            <div className="card">
                <div className="section-header">
                    <div className="section-title">Recent activity</div>
                </div>
                <div className="activity-list">
                    <ActivityRow
                        color="var(--teal-400)"
                        time="Today, 8:42 AM"
                        content={<><strong>Marco Reyes</strong> uploaded 4 site photos — Elmwood framing inspection</>}
                    />
                    <ActivityRow
                        color="var(--amber-400)"
                        time="Yesterday, 4:15 PM"
                        content={<><strong>Invoice #1047</strong> marked paid — $42,800 received from Thompson family</>}
                    />
                    <ActivityRow
                        color="var(--coral-400)"
                        time="Yesterday, 11:00 AM"
                        content={<><strong>Lakewood Renovation</strong> flagged as delayed — permit approval pending</>}
                    />
                    <ActivityRow
                        color="var(--color-border-primary)"
                        time="May 1, 2:30 PM"
                        content={<><strong>Chen family</strong> approved change order #3 — $8,500 additional scope</>}
                    />
                </div>
            </div>
        </div>
    );
}

// Subcomponents
function ProjectRow({ color, name, client, progress, badgeText, badgeClass }) {
    return (
        <div className="project-row">
            <div className="project-dot" style={{ background: color }}></div>
            <div className="project-info">
                <div className="project-name">{name}</div>
                <div className="project-client">{client}</div>
            </div>
            <div className="progress-wrap">
                <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${progress}%`, background: color }}></div>
                </div>
                <div className="progress-pct">{progress}%</div>
            </div>
            <span className={`badge ${badgeClass}`}>{badgeText}</span>
        </div>
    );
}

function TaskRow({ title, meta, completed, prioColor }) {
    return (
        <div className="task-row">
            <div className={`task-check ${completed ? 'completed' : ''}`}>
                {completed && <Check size={12} strokeWidth={3} />}
            </div>
            <div className={`task-body ${completed ? 'completed' : ''}`}>
                <div className="task-title">{title}</div>
                <div className="task-meta">{meta}</div>
            </div>
            <div className="activity-dot" style={{ background: prioColor, width: '6px', height: '6px', marginTop: '6px', marginRight: '4px' }}></div>
        </div>
    );
}

function ActivityRow({ color, content, time }) {
    return (
        <div className="activity-row">
            <div className="activity-dot" style={{ background: color }}></div>
            <div>
                <div className="activity-text">{content}</div>
                <div className="activity-time">{time}</div>
            </div>
        </div>
    );
}
