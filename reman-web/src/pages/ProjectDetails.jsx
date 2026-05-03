import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Save, Lock } from 'lucide-react';

export default function ProjectDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    // Form state - Client Link
    const [clients, setClients] = useState([]);
    const [selectedClientId, setSelectedClientId] = useState('');

    // Form state - Site
    const [siteAddress, setSiteAddress] = useState('');
    const [parcelNumber, setParcelNumber] = useState('');
    const [hoaStatus, setHoaStatus] = useState('');
    const [zoning, setZoning] = useState('');
    const [lotSize, setLotSize] = useState('');
    const [siteNotes, setSiteNotes] = useState('');

    // Form state - Scope
    const [projectName, setProjectName] = useState('');
    const [projectType, setProjectType] = useState('');
    const [workAreas, setWorkAreas] = useState([]);
    const [sqFt, setSqFt] = useState('');
    const [stories, setStories] = useState('');
    const [scope, setScope] = useState('');
    const [exclusions, setExclusions] = useState('');

    // Form State - Schedule
    const [duration, setDuration] = useState('');
    const [scheduleConstraints, setScheduleConstraints] = useState('');
    const [paymentSchedule, setPaymentSchedule] = useState('');
    const [subsNeeded, setSubsNeeded] = useState('');
    const [planReference, setPlanReference] = useState('');
    const [permitStatus, setPermitStatus] = useState('');
    const [internalNotes, setInternalNotes] = useState('');
    const [status, setStatus] = useState('');

    // Form State - Finance
    const [contractVal, setContractVal] = useState('');
    const [contingency, setContingency] = useState('10');
    const [retainage, setRetainage] = useState('10');

    const base = parseFloat(contractVal) || 0;
    const cpct = parseFloat(contingency) || 0;
    const rpct = parseFloat(retainage) || 0;
    const cont = base * (cpct / 100);
    const total = base + cont;
    const ret = total * (rpct / 100);

    const fmt = (n) => isNaN(n) ? '—' : '$' + Math.round(n).toLocaleString();

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const res = await fetch(`http://localhost:8000/api/projects/${id}`, {
                    headers: { 'Authorization': `Bearer ${user?.token}` }
                });
                if (res.ok) {
                    const data = await res.json();

                    setSelectedClientId(data.client ? data.client.id : '');

                    setSiteAddress(data.project.site_address || '');
                    setParcelNumber(data.project.parcel_number || '');
                    setHoaStatus(data.project.hoa_status || '');
                    setZoning(data.project.zoning_classification || '');
                    setLotSize(data.project.lot_size || '');
                    setSiteNotes(data.project.site_notes || '');

                    setProjectName(data.project.name || '');
                    setProjectType(data.project.project_type || '');
                    setWorkAreas(data.project.work_areas || []);
                    setSqFt(data.project.square_footage || '');
                    setStories(data.project.stories || '');
                    setScope(data.project.description || '');
                    setExclusions(data.project.exclusions || '');

                    setDuration(data.project.duration_estimate || '');
                    setScheduleConstraints(data.project.schedule_constraints || '');
                    setPaymentSchedule(data.project.payment_schedule || '');
                    setSubsNeeded(data.project.subs_needed || '');
                    setPlanReference(data.project.plan_reference || '');
                    setPermitStatus(data.project.permit_status || '');
                    setInternalNotes(data.project.internal_notes || '');
                    setStatus(data.project.status || 'estimating');
                } else {
                    setError('Project not found');
                }
            } catch (err) {
                setError('Failed to fetch project');
            } finally {
                setLoading(false);
            }
            try {
                const resF = await fetch(`http://localhost:8000/api/projects/${id}/finance`, { headers: { 'Authorization': `Bearer ${user?.token}` } });
                if (resF.ok) {
                    const dataF = await resF.json();
                    if (dataF.estimate) {
                        if (dataF.estimate.base_value) setContractVal(dataF.estimate.base_value);
                        if (dataF.estimate.contingency_pct) setContingency(dataF.estimate.contingency_pct);
                        if (dataF.estimate.retainage_pct) setRetainage(dataF.estimate.retainage_pct);
                    }
                }
            } catch (e) { }
            try {
                const resC = await fetch('http://localhost:8000/api/clients/', { headers: { 'Authorization': `Bearer ${user?.token}` } });
                if (resC.ok) setClients(await resC.json());
            } catch (e) { }
        };
        if (id && user) fetchProject();
    }, [id, user]);

    const isLocked = status === 'active' || status === 'completed';

    const handleSave = async () => {
        setSaving(true);
        const payload = {
            name: projectName,
            status: status,
            site_address: siteAddress,
            project_type: projectType,
            square_footage: sqFt ? parseInt(sqFt) : null,
            description: scope,

            parcel_number: parcelNumber,
            hoa_status: hoaStatus,
            zoning_classification: zoning,
            lot_size: lotSize ? parseInt(lotSize) : null,
            site_notes: siteNotes,
            work_areas: workAreas,
            stories: stories,
            exclusions: exclusions,
            duration_estimate: duration,
            schedule_constraints: scheduleConstraints,
            payment_schedule: paymentSchedule,
            subs_needed: subsNeeded,
            plan_reference: planReference,
            permit_status: permitStatus,
            internal_notes: internalNotes,

            base_value: base > 0 ? base : null,
            contingency_pct: cpct,
            retainage_pct: rpct,

            client_id: selectedClientId
        };

        try {
            const res = await fetch(`http://localhost:8000/api/projects/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user?.token}`
                },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                alert("Project details updated successfully!");
                navigate('/projects');
            } else {
                alert("Failed to save project.");
            }
        } catch (e) {
            console.error("Error saving project:", e);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="content">Loading project details...</div>;
    if (error) return <div className="content">{error}</div>;

    return (
        <div className="content" style={{ maxWidth: "780px", paddingBottom: "64px" }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: "24px", justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <button
                        onClick={() => navigate('/projects')}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--color-text-secondary)' }}
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <h2 style={{ fontSize: "24px", color: "var(--color-text-primary)" }}>{projectName}</h2>
                    {isLocked && (
                        <span className="badge badge-active" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Lock size={12} /> Contracted (Read-Only)
                        </span>
                    )}
                </div>
                <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                    <select
                        style={{ ...inputStyle, width: "160px", background: 'white' }}
                        value={status}
                        onChange={e => setStatus(e.target.value)}
                    >
                        <option value="estimating">Estimating</option>
                        <option value="active">Active (Contracted)</option>
                        <option value="completed">Completed</option>
                        <option value="delayed">Delayed</option>
                    </select>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving || isLocked}>
                        <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>

            {/* Section 1: Client */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--amber-600)", color: "white", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>1</div>
                        <div className="section-title">Client Information</div>
                    </div>
                </div>
                <div className="two-col" style={{ gap: "16px", marginBottom: "0", gridTemplateColumns: "1fr" }}>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Linked Client</label>
                        <select style={inputStyle} value={selectedClientId} onChange={e => setSelectedClientId(e.target.value)} disabled={isLocked}>
                            <option value="">-- Select Client --</option>
                            {clients.map(c => (
                                <option key={c.id} value={c.id}>{c.name} ({c.primary_contact_email})</option>
                            ))}
                        </select>
                        <p style={{ fontSize: "11px", color: "var(--color-text-tertiary)", marginTop: "6px" }}>Editing client-specific details (like email and phone number) must be done from the <strong style={{ cursor: "pointer", color: "var(--amber-600)" }} onClick={() => navigate('/clients')}>Clients</strong> tab.</p>
                    </div>
                </div>
            </div>

            {/* Section 2: Project Site */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--color-border-primary)", color: "var(--color-text-secondary)", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>2</div>
                        <div className="section-title">Project Site</div>
                    </div>
                </div>
                <div className="two-col" style={{ gap: "16px", marginBottom: "16px", gridTemplateColumns: "1fr 1fr" }}>
                    <div className="field-group" style={{ gridColumn: "span 2" }}>
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Site address</label>
                        <input type="text" style={inputStyle} value={siteAddress} onChange={e => setSiteAddress(e.target.value)} disabled={isLocked} />
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Parcel / APN Number</label>
                        <input type="text" style={inputStyle} value={parcelNumber} onChange={e => setParcelNumber(e.target.value)} disabled={isLocked} />
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>HOA Status</label>
                        <select style={inputStyle} value={hoaStatus} onChange={e => setHoaStatus(e.target.value)} disabled={isLocked}>
                            <option value="">Select status</option>
                            <option value="No HOA">No HOA</option>
                            <option value="Yes - approval required">Yes — approval required</option>
                            <option value="Yes - FYI only">Yes — FYI only</option>
                        </select>
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Zoning Classification</label>
                        <input type="text" style={inputStyle} value={zoning} onChange={e => setZoning(e.target.value)} disabled={isLocked} />
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Lot Size (sq ft)</label>
                        <input type="number" style={inputStyle} value={lotSize} onChange={e => setLotSize(e.target.value)} disabled={isLocked} />
                    </div>
                </div>
                <div className="field-group">
                    <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Site Access Notes & Restrictions</label>
                    <textarea style={{ ...inputStyle, minHeight: "80px", resize: "vertical" }} value={siteNotes} onChange={e => setSiteNotes(e.target.value)} disabled={isLocked}></textarea>
                </div>
            </div>

            {/* Section 3: Scope */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--color-border-primary)", color: "var(--color-text-secondary)", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>3</div>
                        <div className="section-title">Project Scope</div>
                    </div>
                </div>
                <div className="two-col" style={{ gap: "16px", marginBottom: "16px", gridTemplateColumns: "1fr 1fr" }}>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Project Name</label>
                        <input type="text" style={inputStyle} value={projectName} onChange={e => setProjectName(e.target.value)} disabled={isLocked} />
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Project type</label>
                        <select style={inputStyle} value={projectType} onChange={e => setProjectType(e.target.value)} disabled={isLocked}>
                            <option value="">Select type</option>
                            <option value="New construction">New construction</option>
                            <option value="Addition">Addition</option>
                            <option value="Full renovation">Full renovation</option>
                        </select>
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Square footage</label>
                        <input type="number" style={inputStyle} value={sqFt} onChange={e => setSqFt(e.target.value)} disabled={isLocked} />
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Stories</label>
                        <select style={inputStyle} value={stories} onChange={e => setStories(e.target.value)} disabled={isLocked}>
                            <option value="">Select</option>
                            <option value="1 story">1 story</option>
                            <option value="2 stories">2 stories</option>
                            <option value="3+ stories">3+ stories</option>
                            <option value="Split level">Split level</option>
                        </select>
                    </div>
                    <div className="field-group" style={{ gridColumn: "span 2" }}>
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Work areas <span style={{ color: "var(--color-text-tertiary)" }}>(Select all that apply)</span></label>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginTop: "4px" }}>
                            {["Foundation / structural", "Framing", "Roofing", "Electrical", "Plumbing", "HVAC", "Insulation / drywall", "Windows / doors", "Flooring", "Cabinetry / millwork", "Painting", "Exterior / landscaping"].map(area => (
                                <label key={area} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "var(--color-text-primary)", cursor: isLocked ? "default" : "pointer" }}>
                                    <input
                                        type="checkbox"
                                        disabled={isLocked}
                                        checked={workAreas.includes(area)}
                                        onChange={(e) => {
                                            if (e.target.checked) setWorkAreas([...workAreas, area]);
                                            else setWorkAreas(workAreas.filter(a => a !== area));
                                        }}
                                        style={{ accentColor: "var(--amber-600)" }}
                                    />
                                    {area}
                                </label>
                            ))}
                        </div>
                    </div>
                    <div className="field-group" style={{ gridColumn: "span 2" }}>
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Full Scope Description</label>
                        <textarea style={{ ...inputStyle, minHeight: "80px", resize: "vertical" }} value={scope} onChange={e => setScope(e.target.value)} disabled={isLocked}></textarea>
                    </div>
                    <div className="field-group" style={{ gridColumn: "span 2" }}>
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Known Exclusions</label>
                        <textarea placeholder="e.g. Appliances, Landscaping, Permits" style={{ ...inputStyle, minHeight: "60px", resize: "vertical" }} value={exclusions} onChange={e => setExclusions(e.target.value)} disabled={isLocked}></textarea>
                    </div>
                </div>
            </div>

            {/* Section 4: Project Schedule and Details */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--color-border-primary)", color: "var(--color-text-secondary)", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>4</div>
                        <div className="section-title">Project Schedule and Details</div>
                    </div>
                </div>
                <div className="two-col" style={{ gap: "16px", marginBottom: "16px", gridTemplateColumns: "1fr 1fr" }}>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Estimated Duration</label>
                        <select style={inputStyle} value={duration} onChange={e => setDuration(e.target.value)} disabled={isLocked}>
                            <option value="">Select duration</option>
                            <option value="Under 1 month">Under 1 month</option>
                            <option value="1-3 months">1-3 months</option>
                            <option value="3-6 months">3-6 months</option>
                            <option value="6-12 months">6-12 months</option>
                            <option value="12+ months">12+ months</option>
                        </select>
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Payment Schedule</label>
                        <select style={inputStyle} value={paymentSchedule} onChange={e => setPaymentSchedule(e.target.value)} disabled={isLocked}>
                            <option value="">Select schedule</option>
                            <option value="Milestone draws">Milestone draws</option>
                            <option value="Monthly progress billing">Monthly progress billing</option>
                            <option value="50% deposit">50% deposit</option>
                        </select>
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Target Subs (CSV)</label>
                        <input type="text" placeholder="e.g. Electrician, Painter, Roofer" style={inputStyle} value={subsNeeded} onChange={e => setSubsNeeded(e.target.value)} disabled={isLocked} />
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Permit Status</label>
                        <select style={inputStyle} value={permitStatus} onChange={e => setPermitStatus(e.target.value)} disabled={isLocked}>
                            <option value="">Select</option>
                            <option value="Not yet applied">Not yet applied</option>
                            <option value="In progress">Application in progress</option>
                            <option value="Approved">Permit approved</option>
                        </select>
                    </div>
                    <div className="field-group" style={{ gridColumn: "span 2" }}>
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Schedule Constraints</label>
                        <input type="text" placeholder="e.g. No work on Sundays" style={inputStyle} value={scheduleConstraints} onChange={e => setScheduleConstraints(e.target.value)} disabled={isLocked} />
                    </div>
                    <div className="field-group" style={{ gridColumn: "span 2" }}>
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Plan Set Reference</label>
                        <input type="text" placeholder="e.g. Rev B" style={inputStyle} value={planReference} onChange={e => setPlanReference(e.target.value)} disabled={isLocked} />
                    </div>
                    <div className="field-group" style={{ gridColumn: "span 2" }}>
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Internal Notes</label>
                        <textarea placeholder="Not visible to clients" style={{ ...inputStyle, minHeight: "60px", resize: "vertical" }} value={internalNotes} onChange={e => setInternalNotes(e.target.value)} disabled={isLocked}></textarea>
                    </div>
                </div>
            </div>

            {/* Section 5: Projected Budget & Contract Value */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--color-border-primary)", color: "var(--color-text-secondary)", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>5</div>
                        <div className="section-title">Projected Budget & Contract Value</div>
                    </div>
                </div>

                <div className="two-col" style={{ gap: "16px", marginBottom: "16px", gridTemplateColumns: "1fr 1fr" }}>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Estimated contract value ($) <span style={{ color: "#D85A30" }}>*</span></label>
                        <input type="number" placeholder="210000" style={inputStyle} value={contractVal} onChange={(e) => setContractVal(e.target.value)} disabled={isLocked} />
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Contingency %</label>
                        <input type="number" placeholder="10" value={contingency} onChange={(e) => setContingency(e.target.value)} style={inputStyle} disabled={isLocked} />
                    </div>
                    <div className="field-group">
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Retainage %</label>
                        <input type="number" placeholder="10" value={retainage} onChange={(e) => setRetainage(e.target.value)} style={inputStyle} disabled={isLocked} />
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
            </div>

            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-start", marginTop: "32px", paddingTop: "24px", borderTop: "1px solid var(--color-border-primary)" }}>
                <p style={{ fontSize: "12px", color: "var(--color-text-tertiary)" }}>Change orders and active invoices continue to be managed within the centralized Invoices & Estimates tab.</p>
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
