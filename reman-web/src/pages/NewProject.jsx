import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Save } from 'lucide-react';

export default function NewProject() {
    const navigate = useNavigate();
    const { user } = useAuth();

    // State for all form fields
    const [clientName, setClientName] = useState('');
    const [clientType, setClientType] = useState('');
    const [primaryEmail, setPrimaryEmail] = useState('');
    const [projectName, setProjectName] = useState('');
    const [siteAddress, setSiteAddress] = useState('');
    const [projectType, setProjectType] = useState('');
    const [sqFt, setSqFt] = useState('');
    const [scope, setScope] = useState('');

    const [contractVal, setContractVal] = useState('');
    const [contingency, setContingency] = useState('10');
    const [retainage, setRetainage] = useState('10');
    const [allowances, setAllowances] = useState([{ id: 1, name: '', amount: '' }]);

    const base = parseFloat(contractVal) || 0;
    const cpct = parseFloat(contingency) || 0;
    const rpct = parseFloat(retainage) || 0;
    const cont = base * (cpct / 100);
    const total = base + cont;
    const ret = total * (rpct / 100);

    const fmt = (n) => isNaN(n) ? '—' : '$' + Math.round(n).toLocaleString();

    const addAllowance = () => {
        setAllowances([...allowances, { id: Date.now(), name: '', amount: '' }]);
    };

    const removeAllowance = (id) => {
        if (allowances.length > 1) {
            setAllowances(allowances.filter(a => a.id !== id));
        }
    };

    const handleSubmit = async () => {
        const payload = {
            client_name: clientName,
            client_type: clientType,
            primary_contact_email: primaryEmail,
            name: projectName,
            site_address: siteAddress,
            project_type: projectType,
            square_footage: sqFt ? parseInt(sqFt) : null,
            description: scope,
            base_value: base > 0 ? base : null,
            contingency_pct: cpct,
            retainage_pct: rpct
        };

        try {
            const res = await fetch('http://localhost:8000/api/projects/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user?.token}`
                },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                navigate('/onboarding');
            } else {
                alert("Failed to create project");
            }
        } catch (e) {
            console.error("Error creating project:", e);
        }
    };

    return (
        <div className="content" style={{ maxWidth: "720px", paddingBottom: "64px" }}>
            <h2 style={{ marginBottom: "8px", fontSize: "24px", color: "var(--color-text-primary)" }}>New Project Setup</h2>
            <p style={{ fontSize: "12px", color: "var(--color-text-tertiary)", marginBottom: "24px" }}>
                Fields marked <span style={{ color: "#D85A30" }}>*</span> are required
            </p>

            {/* Section 1 */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--amber-600)", color: "white", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>1</div>
                        <div className="section-title">Client</div>
                    </div>
                </div>
                <div className="two-col" style={{ gap: "16px", marginBottom: "0", gridTemplateColumns: "1fr 1fr" }}>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Client name <span style={{ color: "#D85A30" }}>*</span></label>
                        <input type="text" placeholder="e.g. Thompson family" style={inputStyle} value={clientName} onChange={e => setClientName(e.target.value)} />
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Client type <span style={{ color: "#D85A30" }}>*</span></label>
                        <select style={inputStyle} value={clientType} onChange={e => setClientType(e.target.value)}>
                            <option value="">Select type</option>
                            <option value="Homeowner">Homeowner</option>
                            <option value="Investor / developer">Investor / developer</option>
                            <option value="Repeat client">Repeat client</option>
                        </select>
                    </div>
                    <div className="field-group" style={{ gridColumn: "span 2" }}>
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Primary contact email <span style={{ color: "#D85A30" }}>*</span></label>
                        <input type="email" placeholder="sarah@example.com" style={inputStyle} value={primaryEmail} onChange={e => setPrimaryEmail(e.target.value)} />
                    </div>
                </div>
            </div>

            {/* Section 2 */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--color-border-primary)", color: "var(--color-text-secondary)", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>2</div>
                        <div className="section-title">Project Site & Scope</div>
                    </div>
                </div>
                <div className="two-col" style={{ gap: "16px", marginBottom: "16px", gridTemplateColumns: "1fr 1fr" }}>
                    <div className="field-group" style={{ gridColumn: "span 2" }}>
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Project name <span style={{ color: "#D85A30" }}>*</span></label>
                        <input type="text" placeholder="e.g. Elmwood Custom Home" style={inputStyle} value={projectName} onChange={e => setProjectName(e.target.value)} />
                    </div>
                    <div className="field-group" style={{ gridColumn: "span 2" }}>
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Site address <span style={{ color: "#D85A30" }}>*</span></label>
                        <input type="text" placeholder="142 Elmwood Drive..." style={inputStyle} value={siteAddress} onChange={e => setSiteAddress(e.target.value)} />
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Project type</label>
                        <select style={inputStyle} value={projectType} onChange={e => setProjectType(e.target.value)}>
                            <option value="">Select type</option>
                            <option value="New construction">New construction</option>
                            <option value="Addition">Addition</option>
                            <option value="Full renovation">Full renovation</option>
                        </select>
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Square footage</label>
                        <input type="number" placeholder="2,400 sq ft" style={inputStyle} value={sqFt} onChange={e => setSqFt(e.target.value)} />
                    </div>
                </div>
                <div className="field-group">
                    <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Scope description</label>
                    <textarea placeholder="Describe the full scope of work..." style={{ ...inputStyle, minHeight: "80px", resize: "vertical" }} value={scope} onChange={e => setScope(e.target.value)}></textarea>
                </div>
            </div>

            {/* Section 3 Configurable Budget */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--color-border-primary)", color: "var(--color-text-secondary)", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>3</div>
                        <div className="section-title">Budget & Contract</div>
                    </div>
                </div>

                <div className="two-col" style={{ gap: "16px", marginBottom: "16px", gridTemplateColumns: "1fr 1fr" }}>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Estimated contract value ($) <span style={{ color: "#D85A30" }}>*</span></label>
                        <input type="number" placeholder="210000" style={inputStyle} value={contractVal} onChange={(e) => setContractVal(e.target.value)} />
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Contingency %</label>
                        <input type="number" placeholder="10" value={contingency} onChange={(e) => setContingency(e.target.value)} style={inputStyle} />
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Retainage %</label>
                        <input type="number" placeholder="10" value={retainage} onChange={(e) => setRetainage(e.target.value)} style={inputStyle} />
                    </div>
                </div>

                <div style={{ background: "var(--color-background-secondary)", borderRadius: "8px", padding: "16px", marginBottom: "16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "var(--color-text-secondary)", paddingBottom: "8px" }}>
                        <span>Base contract value</span><span>{base ? fmt(base) : '—'}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "var(--color-text-secondary)", paddingBottom: "12px", borderBottom: "1px solid var(--color-border-primary)" }}>
                        <span>Contingency</span><span>{base ? `${fmt(cont)} (${cpct}%)` : '—'}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "15px", fontWeight: "600", color: "var(--color-text-primary)", paddingTop: "12px" }}>
                        <span>Total contract value</span><span>{base ? fmt(total) : '—'}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "var(--color-text-secondary)", paddingTop: "8px" }}>
                        <span>Retainage held (est.)</span><span>{base ? `${fmt(ret)} held back` : '—'}</span>
                    </div>
                </div>

                <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "8px" }}>Allowances Placeholder</div>
                {allowances.map(a => (
                    <div key={a.id} style={{ display: "grid", gridTemplateColumns: "1fr 120px 32px", gap: "8px", marginBottom: "8px", alignItems: "center" }}>
                        <input type="text" placeholder="e.g. Tile selection" style={inputStyle} />
                        <input type="text" placeholder="$8 / sq ft" style={inputStyle} />
                        <button onClick={() => removeAllowance(a.id)} style={{ width: "28px", height: "28px", borderRadius: "50%", border: "1px solid var(--color-border-primary)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-text-secondary)", background: "white" }}>×</button>
                    </div>
                ))}
                <button onClick={addAllowance} style={{ background: "none", border: "none", color: "var(--amber-600)", fontSize: "13px", cursor: "pointer", fontWeight: "500", marginTop: "8px" }}>+ Add allowance item</button>
            </div>

            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "32px", paddingTop: "24px", borderTop: "1px solid var(--color-border-primary)" }}>
                <button className="btn"><Save size={16} /> Save draft</button>
                <button className="btn btn-primary" onClick={handleSubmit}>
                    Create project <ArrowRight size={16} />
                </button>
            </div>

        </div>
    );
}

const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid var(--color-border-primary)",
    borderRadius: "8px",
    fontSize: "14px",
    fontFamily: "inherit"
};
