import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, X, Save, Edit2, Trash2 } from 'lucide-react';

export default function Team() {
    const { user } = useAuth();
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    // UI State
    const [activeTab, setActiveTab] = useState('Employee'); // 'Employee' or 'Subcontractor'
    const [isCreating, setIsCreating] = useState(false);
    const [currentMember, setCurrentMember] = useState(null);
    const [clients, setClients] = useState([]);
    const [contractors, setContractors] = useState([]);

    // Form State
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [classification, setClassification] = useState('Employee'); // Admin, Employee, Subcontractor
    const [role, setRole] = useState('project_manager'); // Dynamic
    const [clientId, setClientId] = useState('');
    const [contractorId, setContractorId] = useState('');

    const fetchMembers = async () => {
        setLoading(true);
        try {
            const res = await fetch('http://localhost:8000/api/team/', {
                headers: { 'Authorization': `Bearer ${user?.token}` }
            });
            if (res.ok) {
                setMembers(await res.json());
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchMembers();
            fetchClients();
            fetchContractors();
        }
    }, [user]);

    const fetchContractors = async () => {
        try {
            const res = await fetch('http://localhost:8000/api/contractors/', {
                headers: { 'Authorization': `Bearer ${user?.token}` }
            });
            if (res.ok) setContractors(await res.json());
        } catch (e) {
            console.error(e);
        }
    };

    const fetchClients = async () => {
        try {
            const res = await fetch('http://localhost:8000/api/clients/', {
                headers: { 'Authorization': `Bearer ${user?.token}` }
            });
            if (res.ok) setClients(await res.json());
        } catch (e) {
            console.error(e);
        }
    };

    const handleSave = async () => {
        if (!firstName || !lastName || !email) {
            alert("Name and email are required");
            return;
        }

        let finalRole = role;
        if (classification === 'Admin') finalRole = 'admin';
        if (classification === 'Subcontractor') finalRole = 'subcontractor';

        const payload = {
            first_name: firstName,
            last_name: lastName,
            email: email,
            phone: phone,
            role: finalRole,
            client_id: finalRole === 'client_representative' ? (clientId || null) : null,
            contractor_id: classification === 'Subcontractor' ? (contractorId || null) : null,
            member_type: classification === 'Subcontractor' ? 'Subcontractor' : (classification === 'Client Representative' ? 'Client Representative' : 'Employee')
        };

        const isNew = !currentMember;
        const method = isNew ? 'POST' : 'PUT';
        const url = isNew ? 'http://localhost:8000/api/team/' : `http://localhost:8000/api/team/${currentMember.id}`;

        try {
            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user?.token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setIsCreating(false);
                fetchMembers();
                setFirstName(''); setLastName(''); setEmail(''); setPhone(''); setClientId(''); setContractorId('');
            } else {
                const err = await res.json();
                alert(`Failed: ${err.detail || 'Could not save member'}`);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const openEdit = (member) => {
        setCurrentMember(member);
        setFirstName(member.first_name || '');
        setLastName(member.last_name || '');
        setEmail(member.email || '');
        setPhone(member.phone || '');
        setClientId(member.client_id || '');
        setContractorId(member.contractor_id || '');
        let rawRole = member.role.toLowerCase().replace(/ /g, '_');

        let c = 'Employee';
        if (rawRole === 'admin') c = 'Admin';
        else if (rawRole === 'client_representative') c = 'Client Representative';
        else if (['subcontractor', 'plumber', 'electrician', 'carpenter'].includes(rawRole) || member.member_type === 'Subcontractor') c = 'Subcontractor';

        setClassification(c);
        setRole(c === 'Employee' ? rawRole : (c === 'Subcontractor' ? rawRole : rawRole));
        setActiveTab(c === 'Subcontractor' ? 'Subcontractor' : (c === 'Client Representative' ? 'Client Representative' : 'Employee'));
        setIsCreating(true);
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to permanently delete ${name}?`)) {
            try {
                const res = await fetch(`http://localhost:8000/api/team/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${user?.token}` }
                });
                if (res.ok) {
                    setMembers(members.filter(m => m.id !== id));
                    alert("Team member isolated and permanently deleted!");
                } else {
                    const err = await res.json();
                    alert(`Failed: ${err.detail || 'Could not delete member'}`);
                }
            } catch (e) {
                console.error(e);
            }
        }
    };

    // Helper for Avatar colors
    const getInitials = (f, l) => `${f?.charAt(0) || ''}${l?.charAt(0) || ''}`.toUpperCase();
    const colors = ["var(--teal-400)", "var(--blue-400)", "var(--amber-400)", "var(--coral-400)", "var(--gray-400)"];

    // Grouping for tabs
    const displayMembers = members.filter(m => {
        const r = m.role.toLowerCase().replace(/ /g, '_');
        if (activeTab === 'Client Representative') return r === 'client_representative';
        if (activeTab === 'Subcontractor') return ['subcontractor', 'plumber', 'electrician', 'carpenter'].includes(r) || m.member_type === 'Subcontractor';
        // Else Employee / Admin
        return r !== 'client_representative' && !['subcontractor', 'plumber', 'electrician', 'carpenter'].includes(r) && m.member_type !== 'Subcontractor';
    });

    const empCount = members.filter(m => m.role.toLowerCase().replace(/ /g, '_') !== 'client_representative' && m.member_type !== 'Subcontractor' && !['subcontractor', 'plumber', 'electrician', 'carpenter'].includes(m.role.toLowerCase().replace(/ /g, '_'))).length;
    const subCount = members.filter(m => ['subcontractor', 'plumber', 'electrician', 'carpenter'].includes(m.role.toLowerCase().replace(/ /g, '_')) || m.member_type === 'Subcontractor').length;
    const repCount = members.filter(m => m.role.toLowerCase().replace(/ /g, '_') === 'client_representative').length;

    return (
        <div className="content">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px", maxWidth: "1000px" }}>
                <div>
                    <h2 style={{ fontSize: "24px", color: "var(--color-text-primary)", fontWeight: "600", marginBottom: "4px" }}>Team & subcontractors</h2>
                    <p style={{ fontSize: "14px", color: "var(--color-text-secondary)" }}>Manage your internal roster and subcontractor network</p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setCurrentMember(null); setFirstName(''); setLastName(''); setEmail(''); setPhone(''); setClientId(''); setContractorId('');
                    setClassification(activeTab === 'Subcontractor' ? 'Subcontractor' : (activeTab === 'Client Representative' ? 'Client Representative' : 'Employee'));
                    if (activeTab === 'Client Representative') setRole('client_representative');
                    else if (activeTab === 'Subcontractor') setRole('subcontractor');
                    else setRole('project_manager');
                    setIsCreating(true);
                }} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <Plus size={16} /> Add {activeTab === 'Employee' ? 'Member' : (activeTab === 'Client Representative' ? 'Client Representative' : 'Subcontractor')}
                </button>
            </div>

            <div style={{ display: "flex", gap: "24px", marginBottom: "20px", borderBottom: "1px solid var(--color-border-tertiary)", maxWidth: "1000px" }}>
                <div
                    onClick={() => setActiveTab('Employee')}
                    style={{ paddingBottom: "12px", cursor: "pointer", fontSize: "14px", fontWeight: activeTab === 'Employee' ? "500" : "normal", color: activeTab === 'Employee' ? "var(--amber-600)" : "var(--color-text-secondary)", borderBottom: activeTab === 'Employee' ? "2px solid var(--amber-400)" : "2px solid transparent" }}
                >
                    Employees / Admins ({empCount})
                </div>
                <div
                    onClick={() => setActiveTab('Subcontractor')}
                    style={{ paddingBottom: "12px", cursor: "pointer", fontSize: "14px", fontWeight: activeTab === 'Subcontractor' ? "500" : "normal", color: activeTab === 'Subcontractor' ? "var(--amber-600)" : "var(--color-text-secondary)", borderBottom: activeTab === 'Subcontractor' ? "2px solid var(--amber-400)" : "2px solid transparent" }}
                >
                    Subcontractors ({subCount})
                </div>
                <div
                    onClick={() => setActiveTab('Client Representative')}
                    style={{ paddingBottom: "12px", cursor: "pointer", fontSize: "14px", fontWeight: activeTab === 'Client Representative' ? "500" : "normal", color: activeTab === 'Client Representative' ? "var(--amber-600)" : "var(--color-text-secondary)", borderBottom: activeTab === 'Client Representative' ? "2px solid var(--amber-400)" : "2px solid transparent" }}
                >
                    Client Representatives ({repCount})
                </div>
            </div>

            {isCreating && (
                <div style={{ background: "white", padding: "24px", borderRadius: "12px", border: "1px solid var(--color-border-primary)", marginBottom: "32px", maxWidth: "1000px", boxShadow: "0 4px 6px rgba(0,0,0,0.02)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                        <h3 style={{ fontSize: "18px", fontWeight: "600" }}>{currentMember ? "Edit Member" : "Add New Member"}</h3>
                        <button onClick={() => setIsCreating(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)" }}><X size={20} /></button>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" }}>
                        <div className="field-group">
                            <label style={labelStyle}>First Name <span style={{ color: "var(--amber-600)" }}>*</span></label>
                            <input type="text" style={inputStyle} value={firstName} onChange={e => setFirstName(e.target.value)} />
                        </div>
                        <div className="field-group">
                            <label style={labelStyle}>Last Name <span style={{ color: "var(--amber-600)" }}>*</span></label>
                            <input type="text" style={inputStyle} value={lastName} onChange={e => setLastName(e.target.value)} />
                        </div>
                        <div className="field-group">
                            <label style={labelStyle}>Email Address <span style={{ color: "var(--amber-600)" }}>*</span></label>
                            <input type="email" style={inputStyle} value={email} onChange={e => setEmail(e.target.value)} />
                        </div>
                        <div className="field-group">
                            <label style={labelStyle}>Phone Number</label>
                            <input type="tel" style={inputStyle} value={phone} onChange={e => setPhone(e.target.value)} />
                        </div>

                        <div className="field-group">
                            <label style={labelStyle}>Classification</label>
                            <select style={inputStyle} value={classification} onChange={e => {
                                setClassification(e.target.value);
                                if (e.target.value === 'Admin') setRole('admin');
                                else if (e.target.value === 'Subcontractor') setRole('subcontractor');
                                else if (e.target.value === 'Client Representative') setRole('client_representative');
                                else setRole('project_manager');
                            }}>
                                <option value="Admin">Admin</option>
                                <option value="Employee">Employee (Internal Base)</option>
                                <option value="Subcontractor">Subcontractor (External)</option>
                                <option value="Client Representative">Client Representative</option>
                            </select>
                        </div>

                        {classification !== 'Admin' && (
                            <div className="field-group">
                                <label style={labelStyle}>System Role</label>
                                <select style={inputStyle} value={role} onChange={e => setRole(e.target.value)}>
                                    {classification === 'Employee' && (
                                        <>
                                            <option value="project_manager">Project Manager</option>
                                            <option value="foreman">Site Foreman</option>
                                            <option value="site_coordinator">Site Coordinator</option>
                                            <option value="architect">Architect</option>
                                            <option value="engineer">Engineer</option>
                                        </>
                                    )}
                                    {classification === 'Subcontractor' && (
                                        <>
                                            <option value="subcontractor">Subcontractor (General)</option>
                                            <option value="architect">Architect</option>
                                            <option value="engineer">Engineer</option>
                                            <option value="plumber">Plumber</option>
                                            <option value="electrician">Electrician</option>
                                            <option value="carpenter">Carpenter</option>
                                        </>
                                    )}
                                </select>
                            </div>
                        )}

                        {role === 'client_representative' && (
                            <div className="field-group" style={{ gridColumn: "span 2" }}>
                                <label style={labelStyle}>Assigned Client Account <span style={{ color: "var(--amber-600)" }}>*</span></label>
                                <select style={inputStyle} value={clientId} onChange={e => setClientId(e.target.value)}>
                                    <option value="">-- Select Client --</option>
                                    {clients.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {classification === 'Subcontractor' && (
                            <div className="field-group" style={{ gridColumn: "span 2" }}>
                                <label style={labelStyle}>Assigned Vendor Company (General Contractor / Subcontractor) Account</label>
                                <select style={inputStyle} value={contractorId} onChange={e => setContractorId(e.target.value)}>
                                    <option value="">-- Unassigned (Independent Contractor) --</option>
                                    {contractors.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", borderTop: "1px solid var(--color-border-primary)", paddingTop: "16px" }}>
                        <button className="btn" onClick={() => setIsCreating(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleSave} style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                            <Save size={16} /> Save Record
                        </button>
                    </div>
                </div>
            )}

            <div className="team-grid" style={{ maxWidth: "1000px" }}>
                {loading && <div style={{ color: "var(--color-text-secondary)" }}>Loading roster...</div>}
                {!loading && displayMembers.length === 0 && (
                    <div style={{ gridColumn: "1/-1", padding: "40px", textAlign: "center", color: "var(--color-text-secondary)", background: "white", borderRadius: "12px", border: "1px dashed var(--color-border-primary)" }}>
                        No records found for {activeTab}.
                    </div>
                )}
                {!loading && displayMembers.map((m, i) => (
                    <div key={m.id} className="team-card" style={{ position: "relative" }}>
                        <div style={{ position: "absolute", top: "16px", right: "16px", display: "flex", gap: "10px" }}>
                            <button onClick={() => openEdit(m)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)" }} title="Edit"><Edit2 size={15} /></button>
                            <button onClick={() => handleDelete(m.id, m.first_name)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)" }} title="Delete"><Trash2 size={15} /></button>
                        </div>
                        <div className="team-avatar-lg" style={{ background: colors[i % colors.length] }}>
                            {getInitials(m.first_name, m.last_name)}
                        </div>
                        <div className="team-name">{m.first_name} {m.last_name}</div>
                        <div className="team-role">{m.role}</div>
                        <div style={{ fontSize: "12px", color: "var(--color-text-tertiary)", marginTop: "4px" }}>
                            {m.email} <br /> {m.phone || 'No phone listed'}
                        </div>
                        <div className="team-stats" style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid var(--color-border-secondary)" }}>
                            <div className="team-stat"><span className="team-stat-val">{m.projects_count}</span>Projects</div>
                            <div className="team-stat"><span className="team-stat-val">{m.tasks_count}</span>Tasks</div>
                            <div className="team-stat">
                                <span className={`team-stat-val badge ${m.status === 'Active' ? 'badge-active' : 'badge-hold'}`} style={{ display: "inline-flex" }}>
                                    {m.status}
                                </span>
                                Status
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

const inputStyle = { width: "100%", padding: "10px 12px", border: "1px solid var(--color-border-primary)", borderRadius: "8px", fontSize: "14px", fontFamily: "inherit" };
const labelStyle = { fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" };
