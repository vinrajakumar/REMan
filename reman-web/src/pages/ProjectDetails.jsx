import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Save, Lock, Paperclip, X } from 'lucide-react';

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
    const [clientDocs, setClientDocs] = useState([]);

    // Form state - Site
    const [siteAddress, setSiteAddress] = useState('');
    const [parcelNumber, setParcelNumber] = useState('');
    const [hoaStatus, setHoaStatus] = useState('');
    const [zoning, setZoning] = useState('');
    const [lotSize, setLotSize] = useState('');
    const [siteNotes, setSiteNotes] = useState('');
    const [siteDocs, setSiteDocs] = useState([]);

    // Form state - Scope
    const [projectName, setProjectName] = useState('');
    const [projectType, setProjectType] = useState('');
    const [workAreas, setWorkAreas] = useState([]);
    const [sqFt, setSqFt] = useState('');
    const [stories, setStories] = useState('');
    const [scope, setScope] = useState('');
    const [exclusions, setExclusions] = useState('');
    const [scopeDocs, setScopeDocs] = useState([]);

    // Form State - Schedule
    const [duration, setDuration] = useState('');
    const [scheduleConstraints, setScheduleConstraints] = useState('');
    const [paymentSchedule, setPaymentSchedule] = useState('');
    const [subsNeeded, setSubsNeeded] = useState('');
    const [planReference, setPlanReference] = useState('');
    const [permitStatus, setPermitStatus] = useState('');
    const [internalNotes, setInternalNotes] = useState('');
    const [status, setStatus] = useState('');
    const [scheduleDocs, setScheduleDocs] = useState([]);

    // Form State - Finance
    const [contractVal, setContractVal] = useState('');
    const [contingency, setContingency] = useState('10');
    const [retainage, setRetainage] = useState('10');
    const [budgetDocs, setBudgetDocs] = useState([]);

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
                    setStatus(data.project.status || 'project_enquiry');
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
                const attRes = await fetch(`http://localhost:8000/api/projects/${id}/attachments`, { headers: { 'Authorization': `Bearer ${user?.token}` } });
                console.log('[Attachments] status:', attRes.status, 'url:', attRes.url);
                if (attRes.ok) {
                    const atts = await attRes.json();
                    console.log('[Attachments] data:', atts);
                    setClientDocs(atts.filter(a => a.section === 'client'));
                    setSiteDocs(atts.filter(a => a.section === 'site'));
                    setScopeDocs(atts.filter(a => a.section === 'scope'));
                    setScheduleDocs(atts.filter(a => a.section === 'schedule'));
                    setBudgetDocs(atts.filter(a => a.section === 'budget'));
                } else {
                    const errText = await attRes.text();
                    console.error('[Attachments] fetch failed:', attRes.status, errText);
                }
            } catch (e) { console.error('[Attachments] exception:', e); }
            try {
                const resC = await fetch('http://localhost:8000/api/clients/', { headers: { 'Authorization': `Bearer ${user?.token}` } });
                if (resC.ok) setClients(await resC.json());
            } catch (e) { }
        };
        if (id && user) fetchProject();
    }, [id, user]);

    const isLocked = status === 'hand_off' || status === 'maintenance';

    // ── Stage Gate: Entry/Exit criteria checks ─────────────────────────────
    const SECTION_FIELDS = {
        1: { label: 'Client Information', check: () => !!selectedClientId },
        2: { label: 'Project Site', check: () => !!(siteAddress && parcelNumber && hoaStatus && zoning && lotSize) },
        3: { label: 'Project Scope', check: () => !!(projectName && projectType && sqFt && stories && workAreas.length > 0 && scope) },
        4: { label: 'Schedule & Planning', check: () => !!(duration && scheduleConstraints && paymentSchedule && subsNeeded && planReference && permitStatus && internalNotes) },
    };

    // Ordered stage list for direction checks
    const STAGE_ORDER = [
        'project_enquiry', 'feasibility_assessment', 'preliminary_estimate', 'contracting',
        'detail_planning', 'final_budgeting_signoff', 'in_progress', 'hand_off', 'maintenance'
    ];
    // Any stage after project_enquiry requires Sections 1-3
    const GATED_AFTER_ENQUIRY = STAGE_ORDER.slice(1);
    // Any stage after feasibility_assessment requires Section 4
    const GATED_AFTER_FEASIBILITY = STAGE_ORDER.slice(2);
    // Any stage after preliminary_estimate requires Section 5
    const GATED_AFTER_PRELIM = STAGE_ORDER.slice(3);

    const section1Complete = SECTION_FIELDS[1].check();
    const section2Complete = SECTION_FIELDS[2].check();
    const section3Complete = SECTION_FIELDS[3].check();
    const section4Complete = SECTION_FIELDS[4].check();
    const section5Complete = !!(contractVal && parseFloat(contractVal) > 0 && contingency && retainage);
    const gatePassedForAdvance = section1Complete && section2Complete && section3Complete;

    const [gateError, setGateError] = useState('');

    const handleStatusChange = (newStatus) => {
        const currentIdx = STAGE_ORDER.indexOf(status);
        const newIdx = STAGE_ORDER.indexOf(newStatus);
        const isForward = newIdx > currentIdx;

        if (!isForward) {
            // Backward transitions are always allowed
            setGateError('');
            setStatus(newStatus);
            return;
        }

        const missing = [];

        // Gate 1: Sections 1-3 required to leave project_enquiry
        if (status === 'project_enquiry' && GATED_AFTER_ENQUIRY.includes(newStatus)) {
            if (!section1Complete) missing.push('Section 1 – Client Information');
            if (!section2Complete) missing.push('Section 2 – Project Site (address, parcel, HOA, zoning, lot size)');
            if (!section3Complete) missing.push('Section 3 – Project Scope (name, type, sq ft, stories, work areas, scope)');
        }

        // Gate 2: Section 4 required to leave feasibility_assessment
        if (status === 'feasibility_assessment' && GATED_AFTER_FEASIBILITY.includes(newStatus)) {
            if (!section4Complete) missing.push('Section 4 – Schedule & Planning (duration, constraints, payment schedule, subs needed, plan reference, permit status, internal notes)');
        }

        // Gate 3: Section 5 required to leave preliminary_estimate
        if (status === 'preliminary_estimate' && GATED_AFTER_PRELIM.includes(newStatus)) {
            if (!section5Complete) missing.push('Section 5 – Projected Budget & Contract Value (contract value, contingency %, retainage %)');
        }

        if (missing.length > 0) {
            setGateError(`Complete the following before advancing:\n• ${missing.join('\n• ')}`);
            return;
        }
        setGateError('');
        setStatus(newStatus);
    };
    // ─────────────────────────────────────────────────────────────────────────

    const PIPELINE_STAGES = [
        { id: 'project_enquiry', label: '1. Project Enquiry' },
        { id: 'feasibility_assessment', label: '2. Feasibility Assessment' },
        { id: 'preliminary_estimate', label: '3. Preliminary Estimate' },
        { id: 'contracting', label: '4. Contracting' },
        { id: 'detail_planning', label: '5. Detail Planning' },
        { id: 'final_budgeting_signoff', label: '6. Final Budgeting & Signoff' },
        { id: 'in_progress', label: '7. In Progress' },
        { id: 'hand_off', label: '8. Hand Off' },
        { id: 'maintenance', label: '9. Maintenance' },
    ];

    // Section header completion badge helper
    const SectionBadge = ({ complete }) => (
        <span style={{
            marginLeft: '8px', fontSize: '11px', fontWeight: '600', padding: '2px 8px',
            borderRadius: '12px',
            background: complete ? 'rgba(34,197,94,0.12)' : 'rgba(251,146,60,0.12)',
            color: complete ? '#16a34a' : '#c2410c',
        }}>
            {complete ? '✓ Complete' : 'Incomplete'}
        </span>
    );

    const handleDeleteAtt = async (e, f, stateArray, setStateArray) => {
        e.stopPropagation();
        if (f.id) {
            try {
                await fetch(`http://localhost:8000/api/projects/${id}/attachments/${f.id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${user?.token}` }
                });
            } catch (err) {
                console.error("Failed to delete attachment: ", err);
            }
        }
        setStateArray(stateArray.filter(item => item !== f));
    }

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
                // Attachments sync
                const zones = [
                    { name: 'client', files: clientDocs },
                    { name: 'site', files: siteDocs },
                    { name: 'scope', files: scopeDocs },
                    { name: 'schedule', files: scheduleDocs },
                    { name: 'budget', files: budgetDocs }
                ];
                for (const z of zones) {
                    const newFiles = z.files.filter(f => !f.id);
                    if (newFiles.length > 0) {
                        const formData = new FormData();
                        formData.append('section', z.name);
                        newFiles.forEach(nf => formData.append('files', nf));
                        try {
                            await fetch(`http://localhost:8000/api/projects/${id}/attachments`, {
                                method: 'POST',
                                headers: { 'Authorization': `Bearer ${user?.token}` },
                                body: formData
                            });
                        } catch (err) { }
                    }
                }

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
                        style={{ ...inputStyle, width: "200px", background: 'white' }}
                        value={status}
                        onChange={e => handleStatusChange(e.target.value)}
                    >
                        {PIPELINE_STAGES.map(s => (
                            <option key={s.id} value={s.id}>{s.label}</option>
                        ))}
                    </select>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving || isLocked}>
                        <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>

            {/* Stage Gate Error Banner */}
            {gateError && (
                <div style={{
                    background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.3)',
                    borderRadius: '8px', padding: '12px 16px', marginBottom: '20px',
                    color: '#b91c1c', fontSize: '13px', lineHeight: '1.7', whiteSpace: 'pre-line'
                }}>
                    <strong style={{ display: 'block', marginBottom: '4px' }}>⛔ Stage Gate — Cannot advance status</strong>
                    {gateError}
                </div>
            )}

            {/* Section 1: Client */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: section1Complete ? "#16a34a" : "var(--amber-600)", color: "white", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>1</div>
                        <div className="section-title">Client Information</div>
                        <SectionBadge complete={section1Complete} />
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

                    <div className="field-group" style={{ gridColumn: "span 1", marginTop: "12px", padding: "16px", border: "1px dashed var(--color-border-primary)", borderRadius: "8px", background: "var(--color-background-secondary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", cursor: isLocked ? "default" : "pointer" }} onClick={() => !isLocked && document.getElementById('client-docs-edit').click()}>
                        <Paperclip size={16} color="var(--color-text-tertiary)" />
                        <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", textAlign: "center" }}>
                            Attach client-specific files (e.g. KYC, IDs) directly here, or <span style={{ color: "var(--amber-600)", fontWeight: "500" }}>browse files</span>
                        </div>
                        <input id="client-docs-edit" type="file" multiple style={{ display: "none" }} disabled={isLocked} onChange={e => setClientDocs([...clientDocs, ...Array.from(e.target.files)])} onClick={e => e.stopPropagation()} />
                    </div>
                    {clientDocs.length > 0 && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px", gridColumn: "span 1" }}>
                            {clientDocs.map((f, i) => (
                                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", opacity: isLocked ? 0.7 : 1 }}>{f.name || f.filename}</span>
                                    {!isLocked && <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => handleDeleteAtt(e, f, clientDocs, setClientDocs)} />}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Section 2: Project Site */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: section2Complete ? "#16a34a" : "var(--color-border-primary)", color: section2Complete ? "white" : "var(--color-text-secondary)", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>2</div>
                        <div className="section-title">Project Site</div>
                        <SectionBadge complete={section2Complete} />
                    </div>
                </div>
                <div className="two-col" style={{ gap: "16px", marginBottom: "16px", gridTemplateColumns: "1fr 1fr" }}>
                    <div className="field-group" style={{ gridColumn: "span 2" }}>
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Project Name</label>
                        <input type="text" style={inputStyle} value={projectName} onChange={e => setProjectName(e.target.value)} disabled={isLocked} />
                    </div>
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
                <div className="field-group" style={{ marginBottom: "16px" }}>
                    <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Site Access Notes & Restrictions</label>
                    <textarea style={{ ...inputStyle, minHeight: "80px", resize: "vertical" }} value={siteNotes} onChange={e => setSiteNotes(e.target.value)} disabled={isLocked}></textarea>
                </div>
                <div className="field-group" style={{ padding: "16px", border: "1px dashed var(--color-border-primary)", borderRadius: "8px", background: "var(--color-background-secondary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", cursor: isLocked ? "default" : "pointer" }} onClick={() => !isLocked && document.getElementById('site-docs-edit').click()}>
                    <Paperclip size={16} color="var(--color-text-tertiary)" />
                    <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", textAlign: "center" }}>
                        Attach Site Survey data, HOA Docs, or Parcel Maps here, or <span style={{ color: "var(--amber-600)", fontWeight: "500" }}>browse files</span>
                    </div>
                    <input id="site-docs-edit" type="file" multiple style={{ display: "none" }} disabled={isLocked} onChange={e => setSiteDocs([...siteDocs, ...Array.from(e.target.files)])} onClick={e => e.stopPropagation()} />
                </div>
                {siteDocs.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px" }}>
                        {siteDocs.map((f, i) => (
                            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", opacity: isLocked ? 0.7 : 1 }}>{f.name || f.filename}</span>
                                {!isLocked && <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => handleDeleteAtt(e, f, siteDocs, setSiteDocs)} />}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Section 3: Scope */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: section3Complete ? "#16a34a" : "var(--color-border-primary)", color: section3Complete ? "white" : "var(--color-text-secondary)", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>3</div>
                        <div className="section-title">Project Scope</div>
                        <SectionBadge complete={section3Complete} />
                    </div>
                </div>
                <div className="two-col" style={{ gap: "16px", marginBottom: "16px", gridTemplateColumns: "1fr 1fr" }}>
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
                    <div className="field-group" style={{ gridColumn: "span 2", padding: "16px", border: "1px dashed var(--color-border-primary)", borderRadius: "8px", background: "var(--color-background-secondary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", cursor: isLocked ? "default" : "pointer" }} onClick={() => !isLocked && document.getElementById('scope-docs-edit').click()}>
                        <Paperclip size={16} color="var(--color-text-tertiary)" />
                        <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", textAlign: "center" }}>
                            Attach initial Sketches, Renderings, or Scope Overviews, or <span style={{ color: "var(--amber-600)", fontWeight: "500" }}>browse files</span>
                        </div>
                        <input id="scope-docs-edit" type="file" multiple style={{ display: "none" }} disabled={isLocked} onChange={e => setScopeDocs([...scopeDocs, ...Array.from(e.target.files)])} onClick={e => e.stopPropagation()} />
                    </div>
                    {scopeDocs.length > 0 && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px", gridColumn: "span 2" }}>
                            {scopeDocs.map((f, i) => (
                                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", opacity: isLocked ? 0.7 : 1 }}>{f.name || f.filename}</span>
                                    {!isLocked && <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => handleDeleteAtt(e, f, scopeDocs, setScopeDocs)} />}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Section 4: Project Schedule and Details */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: section4Complete ? "#16a34a" : "var(--color-border-primary)", color: section4Complete ? "white" : "var(--color-text-secondary)", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>4</div>
                        <div className="section-title">Project Schedule and Details</div>
                        <SectionBadge complete={section4Complete} />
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
                    <div className="field-group" style={{ gridColumn: "span 2", padding: "16px", border: "1px dashed var(--color-border-primary)", borderRadius: "8px", background: "var(--color-background-secondary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", cursor: isLocked ? "default" : "pointer" }} onClick={() => !isLocked && document.getElementById('schedule-docs-edit').click()}>
                        <Paperclip size={16} color="var(--color-text-tertiary)" />
                        <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", textAlign: "center" }}>
                            Attach formal Plan Sets, Master Calendars, or Master Sub-Agreements, or <span style={{ color: "var(--amber-600)", fontWeight: "500" }}>browse files</span>
                        </div>
                        <input id="schedule-docs-edit" type="file" multiple style={{ display: "none" }} disabled={isLocked} onChange={e => setScheduleDocs([...scheduleDocs, ...Array.from(e.target.files)])} onClick={e => e.stopPropagation()} />
                    </div>
                    {scheduleDocs.length > 0 && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px", gridColumn: "span 2" }}>
                            {scheduleDocs.map((f, i) => (
                                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", opacity: isLocked ? 0.7 : 1 }}>{f.name || f.filename}</span>
                                    {!isLocked && <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => handleDeleteAtt(e, f, scheduleDocs, setScheduleDocs)} />}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Section 5: Projected Budget & Contract Value */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="section-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: section5Complete ? "#16a34a" : "var(--color-border-primary)", color: section5Complete ? "white" : "var(--color-text-secondary)", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>5</div>
                        <div className="section-title">Projected Budget & Contract Value</div>
                        <SectionBadge complete={section5Complete} />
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

                <div className="field-group" style={{ padding: "16px", border: "1px dashed var(--color-border-primary)", borderRadius: "8px", background: "var(--color-background-secondary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", cursor: isLocked ? "default" : "pointer" }} onClick={() => !isLocked && document.getElementById('budget-docs-edit').click()}>
                    <Paperclip size={16} color="var(--color-text-tertiary)" />
                    <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", textAlign: "center" }}>
                        Attach Preliminary Budgets, Funding Approvals, or Estimates, or <span style={{ color: "var(--amber-600)", fontWeight: "500" }}>browse files</span>
                    </div>
                    <input id="budget-docs-edit" type="file" multiple style={{ display: "none" }} disabled={isLocked} onChange={e => setBudgetDocs([...budgetDocs, ...Array.from(e.target.files)])} onClick={e => e.stopPropagation()} />
                </div>
                {budgetDocs.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px" }}>
                        {budgetDocs.map((f, i) => (
                            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", opacity: isLocked ? 0.7 : 1 }}>{f.name || f.filename}</span>
                                {!isLocked && <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => handleDeleteAtt(e, f, budgetDocs, setBudgetDocs)} />}
                            </div>
                        ))}
                    </div>
                )}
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
