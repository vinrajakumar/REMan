import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Download, Filter, Plus, MoreHorizontal, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Projects() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const res = await fetch('http://localhost:8000/api/projects/', {
                    headers: {
                        'Authorization': `Bearer ${user?.token}`
                    }
                });
                if (res.ok) {
                    const data = await res.json();
                    setProjects(data);
                }
            } catch (err) {
                console.error("Failed to fetch projects");
            } finally {
                setLoading(false);
            }
        };
        if (user) {
            fetchProjects();
        }
    }, [user]);

    const handleDelete = async (e, id, name) => {
        e.stopPropagation();
        if (window.confirm(`Are you sure you want to permanently delete project '${name}'?`)) {
            try {
                const res = await fetch(`http://localhost:8000/api/projects/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${user?.token}` }
                });
                if (res.ok) {
                    setProjects(projects.filter(p => p.id !== id));
                    alert("Project successfully deleted!");
                } else {
                    alert("Failed to delete project");
                }
            } catch (err) {
                console.error(err);
            }
        }
    };

    return (
        <div className="content">
            <div className="topbar-actions" style={{ marginBottom: "24px", justifyContent: "flex-end" }}>
                <div style={{ display: "flex", background: "var(--color-background-secondary)", padding: "4px", borderRadius: "8px", gap: "4px" }}>
                    <button className="btn" style={{ background: "white", padding: "6px 12px", border: "1px solid var(--color-border-primary)" }}>List</button>
                    <button className="btn" style={{ background: "transparent", border: "none", padding: "6px 12px" }}>Board</button>
                    <button className="btn" style={{ background: "transparent", border: "none", padding: "6px 12px" }}>Calendar</button>
                </div>
                <button className="btn btn-primary" onClick={() => navigate('/new-project')}><Plus size={16} /> New project</button>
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
                                <th>Status</th>
                                <th style={{ width: "40px" }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: "center", padding: "24px", color: "var(--color-text-secondary)" }}>Loading projects...</td></tr>
                            ) : projects.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: "center", padding: "24px", color: "var(--color-text-secondary)" }}>No projects found. Create one.</td></tr>
                            ) : projects.map((p, i) => (
                                <tr key={i} onClick={() => navigate(`/projects/${p.id}`)} style={{ cursor: "pointer", borderBottom: i === projects.length - 1 ? "none" : "1px solid var(--color-border-tertiary)" }}>
                                    <td>
                                        <strong>{p.name}</strong><br />
                                        <span style={{ fontSize: "12px", color: "var(--color-text-tertiary)" }}>{p.site_address || 'No address'}</span>
                                    </td>
                                    <td>{p.client_name}</td>
                                    <td>{p.project_type || 'Custom Home'}</td>
                                    <td>
                                        <span className={`badge ${p.status === 'active' ? 'badge-active' : p.status === 'estimating' ? 'badge-review' : 'badge-completed'}`}>
                                            {p.status}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            onClick={(e) => handleDelete(e, p.id, p.name)}
                                            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)" }}
                                            title="Delete Project"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
