import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Save, X, Trash2 } from 'lucide-react';

export default function Clients() {
    const { user } = useAuth();
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isEditing, setIsEditing] = useState(false);
    const [currentClient, setCurrentClient] = useState(null);

    // Form State
    const [name, setName] = useState('');
    const [type, setType] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [source, setSource] = useState('');

    const fetchClients = async () => {
        setLoading(true);
        try {
            const res = await fetch('http://localhost:8000/api/clients/', {
                headers: { 'Authorization': `Bearer ${user?.token}` }
            });
            if (res.ok) setClients(await res.json());
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) fetchClients();
    }, [user]);

    const openCreate = () => {
        setCurrentClient(null);
        setName(''); setType(''); setEmail(''); setPhone(''); setSource('');
        setIsEditing(true);
    };

    const openEdit = (client) => {
        setCurrentClient(client);
        setName(client.name || '');
        setType(client.client_type || '');
        setEmail(client.primary_contact_email || '');
        setPhone(client.primary_contact_phone || '');
        setSource(client.lead_source || '');
        setIsEditing(true);
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to permanently delete client '${name}'?`)) {
            try {
                const res = await fetch(`http://localhost:8000/api/clients/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${user?.token}` }
                });
                if (res.ok) {
                    setClients(clients.filter(c => c.id !== id));
                    alert("Client successfully deleted!");
                } else {
                    const err = await res.json();
                    alert(`Failed: ${err.detail || 'Could not delete client'}`);
                }
            } catch (e) {
                console.error(e);
            }
        }
    };

    const handleSave = async () => {
        if (!name || !email) {
            alert("Name and email are required");
            return;
        }

        const payload = {
            name,
            client_type: type,
            primary_contact_email: email,
            primary_contact_phone: phone,
            lead_source: source
        };

        const isNew = !currentClient;
        const url = isNew ? 'http://localhost:8000/api/clients/' : `http://localhost:8000/api/clients/${currentClient.id}`;
        const method = isNew ? 'POST' : 'PUT';

        try {
            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user?.token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setIsEditing(false);
                fetchClients();
            } else {
                alert("Failed to save client");
            }
        } catch (e) {
            console.error(e);
        }
    };

    if (loading) return <div className="content">Loading clients...</div>;

    return (
        <div className="content">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px", maxWidth: "900px" }}>
                <div>
                    <h2 style={{ fontSize: "24px", color: "var(--color-text-primary)", fontWeight: "600", marginBottom: "4px" }}>Client CRM</h2>
                    <p style={{ fontSize: "14px", color: "var(--color-text-secondary)" }}>Manage your homeowner and developer relationships</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <Plus size={16} /> New Client
                </button>
            </div>

            {isEditing && (
                <div style={{ background: "white", padding: "24px", borderRadius: "12px", border: "1px solid var(--color-border-primary)", marginBottom: "32px", maxWidth: "900px", boxShadow: "0 4px 6px rgba(0,0,0,0.02)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                        <h3 style={{ fontSize: "18px", fontWeight: "600" }}>{currentClient ? "Edit Client" : "Create New Client"}</h3>
                        <button onClick={() => setIsEditing(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)" }}><X size={20} /></button>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" }}>
                        <div className="field-group">
                            <label style={labelStyle}>Full Name <span style={{ color: "#D85A30" }}>*</span></label>
                            <input type="text" style={inputStyle} value={name} onChange={e => setName(e.target.value)} placeholder="Thompson family" />
                        </div>
                        <div className="field-group">
                            <label style={labelStyle}>Client Type</label>
                            <select style={inputStyle} value={type} onChange={e => setType(e.target.value)}>
                                <option value="">Select type...</option>
                                <option value="Homeowner">Homeowner</option>
                                <option value="Investor / developer">Investor / developer</option>
                                <option value="Repeat client">Repeat client</option>
                            </select>
                        </div>
                        <div className="field-group">
                            <label style={labelStyle}>Email Address <span style={{ color: "#D85A30" }}>*</span></label>
                            <input type="email" style={inputStyle} value={email} onChange={e => setEmail(e.target.value)} placeholder="client@example.com" />
                        </div>
                        <div className="field-group">
                            <label style={labelStyle}>Phone Number</label>
                            <input type="tel" style={inputStyle} value={phone} onChange={e => setPhone(e.target.value)} placeholder="(555) 000-0000" />
                        </div>
                        <div className="field-group" style={{ gridColumn: "span 2" }}>
                            <label style={labelStyle}>Lead Source</label>
                            <input type="text" style={inputStyle} value={source} onChange={e => setSource(e.target.value)} placeholder="e.g. Nextdoor, Referral" />
                        </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", borderTop: "1px solid var(--color-border-primary)", paddingTop: "16px" }}>
                        <button className="btn" onClick={() => setIsEditing(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleSave} style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                            <Save size={16} /> Save Client
                        </button>
                    </div>
                </div>
            )}

            <div className="table-wrap" style={{ maxWidth: "900px" }}>
                <table>
                    <thead>
                        <tr>
                            <th>Client Name</th>
                            <th>Contact Info</th>
                            <th>Type</th>
                            <th>Lead Source</th>
                            <th style={{ width: "40px" }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {clients.length === 0 ? (
                            <tr><td colSpan="5" style={{ textAlign: "center", padding: "32px", color: "var(--color-text-secondary)" }}>No clients found. Add your first client above.</td></tr>
                        ) : clients.map(c => (
                            <tr key={c.id}>
                                <td style={{ fontWeight: "500", color: "var(--color-text-primary)" }}>{c.name}</td>
                                <td>
                                    <div style={{ fontSize: "14px", color: "var(--color-text-primary)" }}>{c.primary_contact_email}</div>
                                    {c.primary_contact_phone && <div style={{ fontSize: "12px", color: "var(--color-text-tertiary)", marginTop: "2px" }}>{c.primary_contact_phone}</div>}
                                </td>
                                <td>
                                    {c.client_type ? (
                                        <span style={{ fontSize: "12px", padding: "4px 8px", background: "var(--color-background-secondary)", borderRadius: "40px", color: "var(--color-text-secondary)" }}>{c.client_type}</span>
                                    ) : '-'}
                                </td>
                                <td style={{ fontSize: "13px", color: "var(--color-text-secondary)" }}>{c.lead_source || '-'}</td>
                                <td>
                                    <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                                        <button onClick={() => openEdit(c)} style={{ background: "none", border: "none", color: "var(--teal-600)", cursor: "pointer", display: "flex" }} title="Edit Client">
                                            <Edit2 size={16} />
                                        </button>
                                        <button onClick={() => handleDelete(c.id, c.name)} style={{ background: "none", border: "none", color: "var(--color-text-tertiary)", cursor: "pointer", display: "flex" }} title="Delete Client">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

const inputStyle = { width: "100%", padding: "10px 12px", border: "1px solid var(--color-border-primary)", borderRadius: "8px", fontSize: "14px", fontFamily: "inherit" };
const labelStyle = { fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" };
