import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Download, Filter, Plus, MoreHorizontal, Trash2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Projects() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('board');
    const [gateToast, setGateToast] = useState('');  // stage gate error message

    const PIPELINE_STAGES = [
        { id: 'project_enquiry', label: '1. Project Enquiry', color: 'var(--amber-400)' },
        { id: 'feasibility_assessment', label: '2. Feasibility', color: 'var(--amber-500)' },
        { id: 'preliminary_estimate', label: '3. Prelim Estimate', color: 'var(--amber-600)' },
        { id: 'contracting', label: '4. Contracting', color: 'var(--teal-400)' },
        { id: 'detail_planning', label: '5. Detail Planning', color: 'var(--blue-400)' },
        { id: 'final_budgeting_signoff', label: '6. Final Budget', color: 'var(--blue-500)' },
        { id: 'in_progress', label: '7. In Progress', color: 'var(--purple-400)' },
        { id: 'hand_off', label: '8. Hand Off', color: 'var(--coral-500)' },
        { id: 'maintenance', label: '9. Maintenance', color: 'var(--gray-400)' },
    ];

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

    const handleDragStart = (e, project) => {
        e.dataTransfer.setData("projectId", project.id);
    };

    const STAGE_ORDER = [
        'project_enquiry', 'feasibility_assessment', 'preliminary_estimate', 'contracting',
        'detail_planning', 'final_budgeting_signoff', 'in_progress', 'hand_off', 'maintenance'
    ];

    // Section 1-3 gate: required to exit project_enquiry
    const checkEnquiryGate = (proj) => {
        const missing = [];
        if (!proj.client_id) missing.push('Section 1 \u2013 Client Information (no client linked)');
        if (!(proj.site_address && proj.parcel_number && proj.hoa_status && proj.zoning_classification && proj.lot_size))
            missing.push('Section 2 \u2013 Project Site (address, parcel #, HOA, zoning, lot size)');
        if (!(proj.name && proj.project_type && proj.square_footage && proj.stories && proj.work_areas?.length > 0 && proj.description))
            missing.push('Section 3 \u2013 Project Scope (name, type, sq ft, stories, work areas, scope description)');
        return missing;
    };

    // Section 4 gate: required to exit feasibility_assessment
    const checkFeasibilityGate = (proj) => {
        const missing = [];
        if (!(proj.duration_estimate && proj.schedule_constraints && proj.payment_schedule &&
            proj.subs_needed && proj.plan_reference && proj.permit_status && proj.internal_notes))
            missing.push('Section 4 \u2013 Schedule & Planning (duration, constraints, payment schedule, subs needed, plan reference, permit status, internal notes)');
        return missing;
    };

    // Section 5 gate: required to exit preliminary_estimate
    const checkPrelimGate = (proj) => {
        const missing = [];
        const hasValue = proj.base_value && parseFloat(proj.base_value) > 0;
        const hasCont = proj.contingency_pct !== null && proj.contingency_pct !== undefined && proj.contingency_pct !== '';
        const hasRet = proj.retainage_pct !== null && proj.retainage_pct !== undefined && proj.retainage_pct !== '';
        if (!(hasValue && hasCont && hasRet))
            missing.push('Section 5 \u2013 Projected Budget & Contract Value (contract value, contingency %, retainage %)');
        return missing;
    };

    const handleDrop = async (e, stageId) => {
        e.preventDefault();
        const projectId = e.dataTransfer.getData("projectId");
        if (!projectId) return;

        const targetProject = projects.find(p => p.id === projectId);
        if (!targetProject || targetProject.status === stageId) return;

        const currentIdx = STAGE_ORDER.indexOf(targetProject.status);
        const newIdx = STAGE_ORDER.indexOf(stageId);
        const isForward = newIdx > currentIdx;

        // Only run gate on forward moves from gated source stages
        if (isForward && (targetProject.status === 'project_enquiry' || targetProject.status === 'feasibility_assessment' || targetProject.status === 'preliminary_estimate')) {
            try {
                const res = await fetch(`http://localhost:8000/api/projects/${projectId}`, {
                    headers: { 'Authorization': `Bearer ${user?.token}` }
                });
                if (res.ok) {
                    const fullData = await res.json();
                    const proj = fullData.project;
                    let missing = [];
                    if (targetProject.status === 'project_enquiry') missing = checkEnquiryGate(proj);
                    if (targetProject.status === 'feasibility_assessment') missing = checkFeasibilityGate(proj);
                    if (targetProject.status === 'preliminary_estimate') missing = checkPrelimGate(proj);
                    if (missing.length > 0) {
                        setGateToast(`⛔ Cannot advance "${proj.name}" — complete the following first:\n• ${missing.join('\n• ')}`);
                        setTimeout(() => setGateToast(''), 8000);
                        return; // abort the move
                    }
                }
            } catch (err) {
                console.error('Gate check fetch failed', err);
            }
        }

        setGateToast('');

        // Optimistic UI update
        const updatedProjects = projects.map(p => p.id === projectId ? { ...p, status: stageId } : p);
        setProjects(updatedProjects);

        // API update
        try {
            await fetch(`http://localhost:8000/api/projects/${projectId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` },
                body: JSON.stringify({ name: targetProject.name, status: stageId })
            });
        } catch (err) {
            console.error("Failed to update status on drag", err);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    return (
        <div className="content">
            <div className="topbar-actions" style={{ marginBottom: "24px", justifyContent: "space-between" }}>
                <div>
                    <h1 style={{ fontSize: "24px", fontWeight: "600", color: "var(--color-text-primary)", marginBottom: "4px" }}>Project Pipeline</h1>
                    <p style={{ fontSize: "14px", color: "var(--color-text-secondary)" }}>Manage deal flow and construction lifecycle</p>
                </div>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ display: "flex", background: "var(--color-background-secondary)", padding: "4px", borderRadius: "8px", gap: "4px" }}>
                        <button className="btn" onClick={() => setViewMode('list')} style={{ background: viewMode === 'list' ? "white" : "transparent", padding: "6px 12px", border: viewMode === 'list' ? "1px solid var(--color-border-primary)" : "1px solid transparent", boxShadow: viewMode === 'list' ? "0 1px 2px rgba(0,0,0,0.05)" : "none" }}>List</button>
                        <button className="btn" onClick={() => setViewMode('board')} style={{ background: viewMode === 'board' ? "white" : "transparent", padding: "6px 12px", border: viewMode === 'board' ? "1px solid var(--color-border-primary)" : "1px solid transparent", boxShadow: viewMode === 'board' ? "0 1px 2px rgba(0,0,0,0.05)" : "none" }}>Board</button>
                    </div>
                    <button className="btn btn-primary" onClick={() => navigate('/new-project')}><Plus size={16} /> New project</button>
                </div>
            </div>

            {/* Stage Gate Error Toast */}
            {gateToast && (
                <div style={{
                    background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.3)',
                    borderRadius: '8px', padding: '12px 16px', marginBottom: '20px',
                    color: '#b91c1c', fontSize: '13px', lineHeight: '1.8', whiteSpace: 'pre-line',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'
                }}>
                    <span>{gateToast}</span>
                    <button onClick={() => setGateToast('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#b91c1c', fontSize: '16px', lineHeight: '1', marginLeft: '16px', padding: 0 }}>✕</button>
                </div>
            )}

            {viewMode === 'list' ? (
                <div className="card">
                    <div className="section-header">
                        <div className="section-title">All Projects</div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button className="btn"><Filter size={14} /> Filter</button>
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
                                    <tr key={p.id} onClick={() => navigate(`/projects/${p.id}`)} style={{ cursor: "pointer", borderBottom: i === projects.length - 1 ? "none" : "1px solid var(--color-border-tertiary)" }}>
                                        <td>
                                            <strong>{p.name}</strong><br />
                                            <span style={{ fontSize: "12px", color: "var(--color-text-tertiary)" }}>{p.site_address || 'No address'}</span>
                                        </td>
                                        <td>{p.client_name}</td>
                                        <td>{p.project_type || 'Custom Home'}</td>
                                        <td>
                                            <div style={{ fontSize: "11px", fontWeight: "600", color: "var(--color-text-tertiary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>{p.pipeline_status}</div>
                                            <span className="badge badge-active">{PIPELINE_STAGES.find(s => s.id === p.status)?.label || p.status}</span>
                                        </td>
                                        <td>
                                            <button onClick={(e) => handleDelete(e, p.id, p.name)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)" }} title="Delete Project"><Trash2 size={16} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="kanban-wrapper" style={{ display: "flex", gap: "16px", overflowX: "auto", paddingBottom: "24px", height: "calc(100vh - 180px)", alignItems: "flex-start" }}>
                    {PIPELINE_STAGES.map(stage => (
                        <div
                            key={stage.id}
                            style={{ minWidth: "300px", width: "300px", background: "var(--color-background-secondary)", borderRadius: "12px", display: "flex", flexDirection: "column", maxHeight: "100%", border: "1px solid var(--color-border-primary)" }}
                            onDrop={(e) => handleDrop(e, stage.id)}
                            onDragOver={handleDragOver}
                        >
                            <div style={{ padding: "16px", borderBottom: "1px solid var(--color-border-primary)", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, background: "var(--color-background-secondary)", borderTopLeftRadius: "12px", borderTopRightRadius: "12px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: stage.color }}></div>
                                    <div style={{ fontSize: "14px", fontWeight: "600", color: "var(--color-text-primary)" }}>{stage.label}</div>
                                </div>
                                <div style={{ background: "white", padding: "2px 8px", borderRadius: "12px", fontSize: "12px", fontWeight: "600", color: "var(--color-text-secondary)", border: "1px solid var(--color-border-primary)" }}>
                                    {projects.filter(p => p.status === stage.id).length}
                                </div>
                            </div>

                            <div style={{ padding: "12px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "12px" }}>
                                {projects.filter(p => p.status === stage.id).map(p => (
                                    <div
                                        key={p.id}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, p)}
                                        style={{ background: "var(--color-background-primary)", borderRadius: "8px", padding: "16px", border: "1px solid var(--color-border-primary)", cursor: "grab", boxShadow: "0 1px 3px rgba(0,0,0,0.05)", transition: "transform 0.1s ease, box-shadow 0.1s ease" }}
                                    >
                                        <div onClick={() => navigate(`/projects/${p.id}`)} style={{ fontSize: "14px", fontWeight: "600", color: "var(--color-text-primary)", marginBottom: "4px", cursor: "pointer" }}>{p.name}</div>
                                        <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "12px" }}>{p.client_name}</div>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <div style={{ display: "flex", gap: "6px" }}>
                                                <span style={{ fontSize: "11px", padding: "4px 8px", background: "var(--color-background-secondary)", borderRadius: "4px", color: "var(--color-text-secondary)" }}>{p.project_type || 'Unknown'}</span>
                                                <span style={{ fontSize: "11px", padding: "4px 8px", background: "var(--blue-50)", borderRadius: "4px", color: "var(--blue-600)", fontWeight: "500" }}>{p.pipeline_status}</span>
                                            </div>
                                            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                                                <button onClick={(e) => { e.stopPropagation(); navigate(`/projects/${p.id}`); }} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--amber-600)", display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", fontWeight: "700", letterSpacing: "0.5px" }} title="Open Project">OPEN <ArrowRight size={12} /></button>
                                                <button onClick={(e) => handleDelete(e, p.id, p.name)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)" }} title="Delete Project"><Trash2 size={14} /></button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
