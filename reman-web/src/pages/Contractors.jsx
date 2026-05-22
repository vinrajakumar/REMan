import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Save, X, Trash2 } from 'lucide-react';

export default function Contractors() {
    const { user } = useAuth();
    const [contractors, setContractors] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isEditing, setIsEditing] = useState(false);
    const [currentContractor, setCurrentContractor] = useState(null);

    // Form State
    const [name, setName] = useState('');
    const [type, setType] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [source, setSource] = useState('');

    const fetchContractors = async () => {
        setLoading(true);
        try {
            const res = await fetch('http://localhost:8000/api/contractors/', {
                headers: { 'Authorization': `Bearer ${user?.token}` }
            });
            if (res.ok) setContractors(await res.json());
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) fetchContractors();
    }, [user]);

    const openCreate = () => {
        setCurrentContractor(null);
        setName(''); setType(''); setEmail(''); setPhone(''); setSource('');
        setIsEditing(true);
    };

    const openEdit = (contractor) => {
        setCurrentContractor(contractor);
        setName(contractor.name || '');
        setType(contractor.contractor_type || '');
        setEmail(contractor.primary_contact_email || '');
        setPhone(contractor.primary_contact_phone || '');
        setSource(contractor.trade_specialty || '');
        setIsEditing(true);
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to permanently delete contractor '${name}'?`)) {
            try {
                const res = await fetch(`http://localhost:8000/api/contractors/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${user?.token}` }
                });
                if (res.ok) {
                    setContractors(contractors.filter(c => c.id !== id));
                    alert("Contractor successfully deleted!");
                } else {
                    const err = await res.json();
                    alert(`Failed: ${err.detail || 'Could not delete contractor'}`);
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
            contractor_type: type,
            primary_contact_email: email,
            primary_contact_phone: phone,
            trade_specialty: source
        };

        const isNew = !currentContractor;
        const url = isNew ? 'http://localhost:8000/api/contractors/' : `http://localhost:8000/api/contractors/${currentContractor.id}`;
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
                fetchContractors();
            } else {
                alert("Failed to save contractor");
            }
        } catch (e) {
            console.error(e);
        }
    };

    if (loading) return <div className="content">Loading contractors...</div>;

    return (
        <div className="content">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px", maxWidth: "900px" }}>
                <div>
                    <h2 style={{ fontSize: "24px", color: "var(--color-text-primary)", fontWeight: "600", marginBottom: "4px" }}>Contractor CRM</h2>
                    <p style={{ fontSize: "14px", color: "var(--color-text-secondary)" }}>Manage your homeowner and developer relationships</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <Plus size={16} /> New Contractor
                </button>
            </div>

            {isEditing && (
                <div style={{ background: "white", padding: "24px", borderRadius: "12px", border: "1px solid var(--color-border-primary)", marginBottom: "32px", maxWidth: "900px", boxShadow: "0 4px 6px rgba(0,0,0,0.02)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                        <h3 style={{ fontSize: "18px", fontWeight: "600" }}>{currentContractor ? "Edit Contractor" : "Create New Contractor"}</h3>
                        <button onClick={() => setIsEditing(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)" }}><X size={20} /></button>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" }}>
                        <div className="field-group">
                            <label style={labelStyle}>Full Name <span style={{ color: "#D85A30" }}>*</span></label>
                            <input type="text" style={inputStyle} value={name} onChange={e => setName(e.target.value)} placeholder="Thompson family" />
                        </div>
                        <div className="field-group">
                            <label style={labelStyle}>Contractor Type</label>
                            <select style={inputStyle} value={type} onChange={e => setType(e.target.value)}>
                                <option value="">Select type...</option>
                                <option value="General Contractor">General Contractor</option>
                                <option value="Subcontractor">Subcontractor</option>
                                <option value="Supplier/Vendor">Supplier/Vendor</option>
                                <option value="Developer">Developer</option>
                            </select>
                        </div>
                        <div className="field-group">
                            <label style={labelStyle}>Email Address <span style={{ color: "#D85A30" }}>*</span></label>
                            <input type="email" style={inputStyle} value={email} onChange={e => setEmail(e.target.value)} placeholder="contractor@example.com" />
                        </div>
                        <div className="field-group">
                            <label style={labelStyle}>Phone Number</label>
                            <input type="tel" style={inputStyle} value={phone} onChange={e => setPhone(e.target.value)} placeholder="(555) 000-0000" />
                        </div>
                        <div className="field-group" style={{ gridColumn: "span 2" }}>
                            <label style={labelStyle}>Trade Specialty</label>
                            <input type="text" style={inputStyle} value={source} onChange={e => setSource(e.target.value)} placeholder="e.g. Plumbing, Foundation, Framing" />
                        </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", borderTop: "1px solid var(--color-border-primary)", paddingTop: "16px" }}>
                        <button className="btn" onClick={() => setIsEditing(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleSave} style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                            <Save size={16} /> Save Contractor
                        </button>
                    </div>
                </div>
            )}

            <div className="table-wrap" style={{ maxWidth: "900px" }}>
                <table>
                    <thead>
                        <tr>
                            <th>Contractor Name</th>
                            <th>Contact Info</th>
                            <th>Type</th>
                            <th>Trade Specialty</th>
                            <th style={{ width: "40px" }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {contractors.length === 0 ? (
                            <tr><td colSpan="5" style={{ textAlign: "center", padding: "32px", color: "var(--color-text-secondary)" }}>No contractors found. Add your first contractor above.</td></tr>
                        ) : contractors.map(c => (
                            <tr key={c.id}>
                                <td style={{ fontWeight: "500", color: "var(--color-text-primary)" }}>{c.name}</td>
                                <td>
                                    <div style={{ fontSize: "14px", color: "var(--color-text-primary)" }}>{c.primary_contact_email}</div>
                                    {c.primary_contact_phone && <div style={{ fontSize: "12px", color: "var(--color-text-tertiary)", marginTop: "2px" }}>{c.primary_contact_phone}</div>}
                                </td>
                                <td>
                                    {c.contractor_type ? (
                                        <span style={{ fontSize: "12px", padding: "4px 8px", background: "var(--color-background-secondary)", borderRadius: "40px", color: "var(--color-text-secondary)" }}>{c.contractor_type}</span>
                                    ) : '-'}
                                </td>
                                <td style={{ fontSize: "13px", color: "var(--color-text-secondary)" }}>{c.trade_specialty || '-'}</td>
                                <td>
                                    <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                                        <button onClick={() => openEdit(c)} style={{ background: "none", border: "none", color: "var(--teal-600)", cursor: "pointer", display: "flex" }} title="Edit Contractor">
                                            <Edit2 size={16} />
                                        </button>
                                        <button onClick={() => handleDelete(c.id, c.name)} style={{ background: "none", border: "none", color: "var(--color-text-tertiary)", cursor: "pointer", display: "flex" }} title="Delete Contractor">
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
