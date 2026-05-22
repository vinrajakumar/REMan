import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Save, Paperclip, X } from 'lucide-react';

export default function NewProject() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [saving, setSaving] = useState(false);

    // Form state - Client Link
    const [clients, setClients] = useState([]);
    const [selectedClientId, setSelectedClientId] = useState('');
    const [clientDocs, setClientDocs] = useState([]);
    const [scopeDocs, setScopeDocs] = useState([]);
    const [scheduleDocs, setScheduleDocs] = useState([]);
    const [budgetDocs, setBudgetDocs] = useState([]);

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

    // Form State - Schedule
    const [duration, setDuration] = useState('');
    const [scheduleConstraints, setScheduleConstraints] = useState('');
    const [paymentSchedule, setPaymentSchedule] = useState('');
    const [subsNeeded, setSubsNeeded] = useState('');
    const [planReference, setPlanReference] = useState('');
    const [permitStatus, setPermitStatus] = useState('');
    const [internalNotes, setInternalNotes] = useState('');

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
        if (user) fetchClients();
    }, [user]);

    const handleSubmit = async () => {
        if (!selectedClientId) {
            alert("Please select a client before creating the project.");
            return;
        }

        setSaving(true);
        const payload = {
            name: projectName,
            client_id: selectedClientId,

            site_address: siteAddress,
            parcel_number: parcelNumber,
            hoa_status: hoaStatus,
            zoning_classification: zoning,
            lot_size: lotSize ? parseInt(lotSize) : null,
            site_notes: siteNotes,

            project_type: projectType,
            work_areas: workAreas,
            square_footage: sqFt ? parseInt(sqFt) : null,
            stories: stories,
            description: scope,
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
            retainage_pct: rpct
        };

        try {
            const requestBody = JSON.stringify(payload);

            const res = await fetch('http://localhost:8000/api/projects/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user?.token}`
                },
                body: requestBody
            });

            if (res.ok) {
                const data = await res.json();

                // --- Attachments Injection Pipeline ---
                const attachmentZones = [
                    { section: 'client', files: clientDocs },
                    { section: 'site', files: siteDocs },
                    { section: 'scope', files: scopeDocs },
                    { section: 'schedule', files: scheduleDocs },
                    { section: 'budget', files: budgetDocs }
                ];

                for (const zone of attachmentZones) {
                    if (zone.files.length > 0) {
                        const formData = new FormData();
                        formData.append('section', zone.section);
                        zone.files.forEach(file => formData.append('files', file));

                        try {
                            await fetch(`http://localhost:8000/api/projects/${data.project_id}/attachments`, {
                                method: 'POST',
                                headers: { 'Authorization': `Bearer ${user?.token}` },
                                body: formData
                            });
                        } catch (err) {
                            console.error(`Failed to upload ${zone.section} documents:`, err);
                        }
                    }
                }

                alert("Project created successfully!");
                navigate('/projects');
            } else {
                alert("Failed to create project");
            }
        } catch (e) {
            console.error("Error creating project:", e);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="content" style={{ maxWidth: "780px", paddingBottom: "64px" }}>
            <h2 style={{ marginBottom: "8px", fontSize: "24px", color: "var(--color-text-primary)" }}>New Project Setup</h2>
            <p style={{ fontSize: "12px", color: "var(--color-text-tertiary)", marginBottom: "24px" }}>
                Fields marked <span style={{ color: "#D85A30" }}>*</span> are required
            </p>

            {/* --- PHASE 1: Project Enquiry --- */}
            <div style={{ marginBottom: "48px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
                    <div style={{ fontSize: "14px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", color: "var(--amber-600)" }}>Phase 1</div>
                    <div style={{ flex: 1, height: "1px", background: "var(--color-border-primary)" }}></div>
                    <h3 style={{ fontSize: "20px", fontWeight: "600", color: "var(--color-text-primary)" }}>Project Enquiry</h3>
                </div>

                {/* Section 1: Client */}
                <div className="card" style={{ marginBottom: "20px" }}>
                    <div className="section-header">
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                            <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--amber-600)", color: "white", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>1</div>
                            <div className="section-title">Client</div>
                        </div>
                    </div>
                    <div className="two-col" style={{ gap: "16px", marginBottom: "0", gridTemplateColumns: "1fr" }}>
                        <div className="field-group">
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Link to Client <span style={{ color: "#D85A30" }}>*</span></label>
                            <select style={inputStyle} value={selectedClientId} onChange={e => setSelectedClientId(e.target.value)}>
                                <option value="">-- Select an Existing Client --</option>
                                {clients.map(c => (
                                    <option key={c.id} value={c.id}>{c.name} ({c.primary_contact_email})</option>
                                ))}
                            </select>
                            <p style={{ fontSize: "11px", color: "var(--color-text-tertiary)", marginTop: "6px" }}>If the client does not exist, please create them from the <strong style={{ cursor: "pointer", color: "var(--amber-600)" }} onClick={() => navigate('/clients')}>Clients</strong> tab first.</p>
                        </div>

                        <div className="field-group" style={{ gridColumn: "span 1", marginTop: "12px", padding: "16px", border: "1px dashed var(--color-border-primary)", borderRadius: "8px", background: "var(--color-background-secondary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", cursor: "pointer" }} onClick={() => document.getElementById('client-docs-new').click()}>
                            <Paperclip size={16} color="var(--color-text-tertiary)" />
                            <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", textAlign: "center" }}>
                                Attach client-specific files (e.g. KYC, IDs) directly here, or <span style={{ color: "var(--amber-600)", fontWeight: "500" }}>browse files</span>
                            </div>
                            <input id="client-docs-new" type="file" multiple style={{ display: "none" }} onChange={e => setClientDocs([...clientDocs, ...Array.from(e.target.files)])} onClick={e => e.stopPropagation()} />
                        </div>
                        {clientDocs.length > 0 && (
                            <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px", gridColumn: "span 1" }}>
                                {clientDocs.map((f, i) => (
                                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span>
                                        <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => { e.stopPropagation(); setClientDocs(clientDocs.filter((_, idx) => idx !== i)); }} />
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
                            <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--color-border-primary)", color: "var(--color-text-secondary)", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>2</div>
                            <div className="section-title">Project Site</div>
                        </div>
                    </div>
                    <div className="two-col" style={{ gap: "16px", marginBottom: "16px", gridTemplateColumns: "1fr 1fr" }}>
                        <div className="field-group" style={{ gridColumn: "span 2" }}>
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Project Name <span style={{ color: "#D85A30" }}>*</span></label>
                            <input type="text" style={inputStyle} value={projectName} onChange={e => setProjectName(e.target.value)} />
                        </div>
                        <div className="field-group" style={{ gridColumn: "span 2" }}>
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Site address <span style={{ color: "#D85A30" }}>*</span></label>
                            <input type="text" style={inputStyle} value={siteAddress} onChange={e => setSiteAddress(e.target.value)} />
                        </div>
                        <div className="field-group">
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Parcel / APN Number</label>
                            <input type="text" style={inputStyle} value={parcelNumber} onChange={e => setParcelNumber(e.target.value)} />
                        </div>
                        <div className="field-group">
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>HOA Status</label>
                            <select style={inputStyle} value={hoaStatus} onChange={e => setHoaStatus(e.target.value)}>
                                <option value="">Select status</option>
                                <option value="No HOA">No HOA</option>
                                <option value="Yes - approval required">Yes — approval required</option>
                                <option value="Yes - FYI only">Yes — FYI only</option>
                            </select>
                        </div>
                        <div className="field-group">
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Zoning Classification</label>
                            <input type="text" style={inputStyle} value={zoning} onChange={e => setZoning(e.target.value)} />
                        </div>
                        <div className="field-group">
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Lot Size (sq ft)</label>
                            <input type="number" style={inputStyle} value={lotSize} onChange={e => setLotSize(e.target.value)} />
                        </div>
                    </div>
                    <div className="field-group" style={{ marginBottom: "16px" }}>
                        <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Site Access Notes & Restrictions</label>
                        <textarea style={{ ...inputStyle, minHeight: "80px", resize: "vertical" }} value={siteNotes} onChange={e => setSiteNotes(e.target.value)}></textarea>
                    </div>
                    <div className="field-group" style={{ padding: "16px", border: "1px dashed var(--color-border-primary)", borderRadius: "8px", background: "var(--color-background-secondary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", cursor: "pointer" }} onClick={() => document.getElementById('site-docs-new').click()}>
                        <Paperclip size={16} color="var(--color-text-tertiary)" />
                        <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", textAlign: "center" }}>
                            Attach Site Survey data, HOA Docs, or Parcel Maps here, or <span style={{ color: "var(--amber-600)", fontWeight: "500" }}>browse files</span>
                        </div>
                        <input id="site-docs-new" type="file" multiple style={{ display: "none" }} onChange={e => setSiteDocs([...siteDocs, ...Array.from(e.target.files)])} onClick={e => e.stopPropagation()} />
                    </div>
                    {siteDocs.length > 0 && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px" }}>
                            {siteDocs.map((f, i) => (
                                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span>
                                    <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => { e.stopPropagation(); setSiteDocs(siteDocs.filter((_, idx) => idx !== i)); }} />
                                </div>
                            ))}
                        </div>
                    )}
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
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Project type <span style={{ color: "#D85A30" }}>*</span></label>
                            <select style={inputStyle} value={projectType} onChange={e => setProjectType(e.target.value)}>
                                <option value="">Select type</option>
                                <option value="New construction">New construction</option>
                                <option value="Addition">Addition</option>
                                <option value="Full renovation">Full renovation</option>
                            </select>
                        </div>
                        <div className="field-group">
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Square footage</label>
                            <input type="number" style={inputStyle} value={sqFt} onChange={e => setSqFt(e.target.value)} />
                        </div>
                        <div className="field-group">
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Stories</label>
                            <select style={inputStyle} value={stories} onChange={e => setStories(e.target.value)}>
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
                                    <label key={area} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "var(--color-text-primary)", cursor: "pointer" }}>
                                        <input
                                            type="checkbox"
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
                            <textarea style={{ ...inputStyle, minHeight: "80px", resize: "vertical" }} value={scope} onChange={e => setScope(e.target.value)}></textarea>
                        </div>
                        <div className="field-group" style={{ gridColumn: "span 2" }}>
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Known Exclusions</label>
                            <textarea placeholder="e.g. Appliances, Landscaping, Permits" style={{ ...inputStyle, minHeight: "60px", resize: "vertical" }} value={exclusions} onChange={e => setExclusions(e.target.value)}></textarea>
                        </div>
                        <div className="field-group" style={{ gridColumn: "span 2", padding: "16px", border: "1px dashed var(--color-border-primary)", borderRadius: "8px", background: "var(--color-background-secondary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", cursor: "pointer" }} onClick={() => document.getElementById('scope-docs-new').click()}>
                            <Paperclip size={16} color="var(--color-text-tertiary)" />
                            <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", textAlign: "center" }}>
                                Attach initial Sketches, Renderings, or Scope Overviews, or <span style={{ color: "var(--amber-600)", fontWeight: "500" }}>browse files</span>
                            </div>
                            <input id="scope-docs-new" type="file" multiple style={{ display: "none" }} onChange={e => setScopeDocs([...scopeDocs, ...Array.from(e.target.files)])} onClick={e => e.stopPropagation()} />
                        </div>
                        {scopeDocs.length > 0 && (
                            <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px", gridColumn: "span 2" }}>
                                {scopeDocs.map((f, i) => (
                                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span>
                                        <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => { e.stopPropagation(); setScopeDocs(scopeDocs.filter((_, idx) => idx !== i)); }} />
                                    </div>
                                ))}
                            </div>
                        )}
                        {scopeDocs.length > 0 && (
                            <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px", gridColumn: "span 2" }}>
                                {scopeDocs.map((f, i) => (
                                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span>
                                        <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => { e.stopPropagation(); setScopeDocs(scopeDocs.filter((_, idx) => idx !== i)); }} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* --- PHASE 2: Feasibility Assessment --- */}
            <div style={{ marginBottom: "48px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
                    <div style={{ fontSize: "14px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", color: "var(--amber-600)" }}>Phase 2</div>
                    <div style={{ flex: 1, height: "1px", background: "var(--color-border-primary)" }}></div>
                    <h3 style={{ fontSize: "20px", fontWeight: "600", color: "var(--color-text-primary)" }}>Feasibility Assessment</h3>
                </div>

                {/* Section 4: Schedule */}
                <div className="card" style={{ marginBottom: "20px" }}>
                    <div className="section-header">
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                            <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "var(--color-border-primary)", color: "var(--color-text-secondary)", fontSize: "12px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center" }}>4</div>
                            <div className="section-title">Schedule & Details</div>
                        </div>
                    </div>
                    <div className="two-col" style={{ gap: "16px", marginBottom: "16px", gridTemplateColumns: "1fr 1fr" }}>
                        <div className="field-group">
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Estimated Duration</label>
                            <select style={inputStyle} value={duration} onChange={e => setDuration(e.target.value)}>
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
                            <select style={inputStyle} value={paymentSchedule} onChange={e => setPaymentSchedule(e.target.value)}>
                                <option value="">Select schedule</option>
                                <option value="Milestone draws">Milestone draws</option>
                                <option value="Monthly progress billing">Monthly progress billing</option>
                                <option value="50% deposit">50% deposit</option>
                            </select>
                        </div>
                        <div className="field-group">
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Target Subs (CSV)</label>
                            <input type="text" placeholder="e.g. Electrician, Painter, Roofer" style={inputStyle} value={subsNeeded} onChange={e => setSubsNeeded(e.target.value)} />
                        </div>
                        <div className="field-group">
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Permit Status</label>
                            <select style={inputStyle} value={permitStatus} onChange={e => setPermitStatus(e.target.value)}>
                                <option value="">Select</option>
                                <option value="Not yet applied">Not yet applied</option>
                                <option value="In progress">Application in progress</option>
                                <option value="Approved">Permit approved</option>
                            </select>
                        </div>
                        <div className="field-group" style={{ gridColumn: "span 2" }}>
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Schedule Constraints</label>
                            <input type="text" placeholder="e.g. No work on Sundays" style={inputStyle} value={scheduleConstraints} onChange={e => setScheduleConstraints(e.target.value)} />
                        </div>
                        <div className="field-group" style={{ gridColumn: "span 2" }}>
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Plan Set Reference</label>
                            <input type="text" placeholder="e.g. Rev B" style={inputStyle} value={planReference} onChange={e => setPlanReference(e.target.value)} />
                        </div>
                        <div className="field-group" style={{ gridColumn: "span 2" }}>
                            <label style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "6px", display: "block" }}>Internal Notes</label>
                            <textarea placeholder="Not visible to clients" style={{ ...inputStyle, minHeight: "60px", resize: "vertical" }} value={internalNotes} onChange={e => setInternalNotes(e.target.value)}></textarea>
                        </div>
                        <div className="field-group" style={{ gridColumn: "span 2", padding: "16px", border: "1px dashed var(--color-border-primary)", borderRadius: "8px", background: "var(--color-background-secondary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", cursor: "pointer" }} onClick={() => document.getElementById('schedule-docs-new').click()}>
                            <Paperclip size={16} color="var(--color-text-tertiary)" />
                            <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", textAlign: "center" }}>
                                Attach formal Plan Sets, Master Calendars, or Master Sub-Agreements, or <span style={{ color: "var(--amber-600)", fontWeight: "500" }}>browse files</span>
                            </div>
                            <input id="schedule-docs-new" type="file" multiple style={{ display: "none" }} onChange={e => setScheduleDocs([...scheduleDocs, ...Array.from(e.target.files)])} onClick={e => e.stopPropagation()} />
                        </div>
                        {scheduleDocs.length > 0 && (
                            <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px", gridColumn: "span 2" }}>
                                {scheduleDocs.map((f, i) => (
                                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span>
                                        <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => { e.stopPropagation(); setScheduleDocs(scheduleDocs.filter((_, idx) => idx !== i)); }} />
                                    </div>
                                ))}
                            </div>
                        )}
                        {scheduleDocs.length > 0 && (
                            <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px", gridColumn: "span 2" }}>
                                {scheduleDocs.map((f, i) => (
                                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span>
                                        <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => { e.stopPropagation(); setScheduleDocs(scheduleDocs.filter((_, idx) => idx !== i)); }} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* --- PHASE 3: Preliminary Estimate --- */}
            <div style={{ marginBottom: "48px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
                    <div style={{ fontSize: "14px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", color: "var(--amber-600)" }}>Phase 3</div>
                    <div style={{ flex: 1, height: "1px", background: "var(--color-border-primary)" }}></div>
                    <h3 style={{ fontSize: "20px", fontWeight: "600", color: "var(--color-text-primary)" }}>Preliminary Estimate</h3>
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

                    <div className="field-group" style={{ padding: "16px", border: "1px dashed var(--color-border-primary)", borderRadius: "8px", background: "var(--color-background-secondary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", cursor: "pointer" }} onClick={() => document.getElementById('budget-docs-new').click()}>
                        <Paperclip size={16} color="var(--color-text-tertiary)" />
                        <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", textAlign: "center" }}>
                            Attach Preliminary Budgets, Funding Approvals, or Estimates, or <span style={{ color: "var(--amber-600)", fontWeight: "500" }}>browse files</span>
                        </div>
                        <input id="budget-docs-new" type="file" multiple style={{ display: "none" }} onChange={e => setBudgetDocs([...budgetDocs, ...Array.from(e.target.files)])} onClick={e => e.stopPropagation()} />
                    </div>
                    {budgetDocs.length > 0 && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px" }}>
                            {budgetDocs.map((f, i) => (
                                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span>
                                    <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => { e.stopPropagation(); setBudgetDocs(budgetDocs.filter((_, idx) => idx !== i)); }} />
                                </div>
                            ))}
                        </div>
                    )}
                    {budgetDocs.length > 0 && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px" }}>
                            {budgetDocs.map((f, i) => (
                                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", border: "1px solid var(--color-border-primary)", padding: "6px 12px", borderRadius: "6px", fontSize: "12px" }}>
                                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span>
                                    <X size={14} style={{ cursor: "pointer", color: "var(--color-error)" }} onClick={(e) => { e.stopPropagation(); setBudgetDocs(budgetDocs.filter((_, idx) => idx !== i)); }} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "32px", paddingTop: "24px", borderTop: "1px solid var(--color-border-primary)" }}>
                <button className="btn"><Save size={16} /> Save draft</button>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                    {saving ? 'Creating...' : 'Create project'} <ArrowRight size={16} />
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
