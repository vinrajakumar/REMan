import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { FileText, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function Invoices() {
    const { user } = useAuth();
    const [currentStep, setCurrentStep] = useState(0);
    const [projects, setProjects] = useState([]);
    const [selectedProjectId, setSelectedProjectId] = useState(null);
    const [financeData, setFinanceData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const res = await fetch('http://localhost:8000/api/projects/', {
                    headers: { 'Authorization': `Bearer ${user?.token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setProjects(data);
                    if (data.length > 0) setSelectedProjectId(data[0].id);
                }
            } catch (e) {
                console.error(e);
            }
        };
        if (user) fetchProjects();
    }, [user]);

    useEffect(() => {
        if (!selectedProjectId) {
            setLoading(false);
            return;
        }
        const fetchFinance = async () => {
            setLoading(true);
            try {
                const res = await fetch(`http://localhost:8000/api/projects/${selectedProjectId}/finance`, {
                    headers: { 'Authorization': `Bearer ${user?.token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setFinanceData(data);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchFinance();
    }, [selectedProjectId, user]);

    const steps = [
        { label: 'Estimate' },
        { label: 'Contract' },
        { label: 'Change orders' },
        { label: 'Draw invoices' },
        { label: 'Final invoice' },
    ];

    const fmt = (n) => isNaN(n) ? '—' : '$' + Math.round(n).toLocaleString();

    if (loading) return <div className="content">Loading financial data...</div>;
    if (!financeData) return <div className="content">No projects available for financial overview. Create a project first.</div>;

    const base = financeData.estimate.base_value;
    const cont = base * (financeData.estimate.contingency_pct / 100);
    const contractValue = base + cont;

    return (
        <div className="content">
            <div style={{ marginBottom: "40px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                    <h2 style={{ fontSize: "22px", color: "var(--color-text-primary)", fontWeight: "600", marginBottom: "4px" }}>Construction Financial Workflow</h2>
                    <div style={{ fontSize: "14px", color: "var(--color-text-secondary)" }}>Targeting Project: <strong>{financeData.project.name}</strong></div>
                </div>
                <select
                    value={selectedProjectId || ''}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    style={{ padding: "8px 12px", border: "1px solid var(--color-border-primary)", borderRadius: "8px", fontFamily: "inherit" }}
                >
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
            </div>

            {/* Stepper Progress */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: "40px" }}>
                {steps.map((step, index) => (
                    <div key={index} style={{ display: "flex", alignItems: "center", flex: index !== steps.length - 1 ? 1 : 0 }}>
                        <div
                            onClick={() => setCurrentStep(index)}
                            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", cursor: "pointer" }}
                        >
                            <div style={{
                                width: "40px", height: "40px", borderRadius: "50%",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontWeight: "600", fontSize: "15px", transition: "all 0.3s",
                                background: currentStep === index ? "var(--amber-600)" : currentStep > index ? "var(--teal-600)" : "white",
                                color: currentStep === index || currentStep > index ? "white" : "var(--color-text-secondary)",
                                border: currentStep > index ? "none" : currentStep === index ? "none" : "2px solid var(--color-border-primary)",
                                boxShadow: currentStep === index ? "0 0 0 4px var(--amber-100)" : "none"
                            }}>
                                {currentStep > index ? <CheckCircle2 size={20} strokeWidth={2.5} /> : index + 1}
                            </div>
                            <div style={{
                                fontSize: "13px", fontWeight: currentStep >= index ? "600" : "500",
                                color: currentStep === index ? "var(--amber-600)" : currentStep > index ? "var(--teal-600)" : "var(--color-text-tertiary)",
                                whiteSpace: "nowrap"
                            }}>
                                {step.label}
                            </div>
                        </div>
                        {index !== steps.length - 1 && (
                            <div style={{ flex: 1, height: "3px", background: currentStep > index ? "var(--teal-600)" : "var(--color-border-primary)", margin: "0 16px", marginTop: "-20px", transition: "all 0.3s" }}></div>
                        )}
                    </div>
                ))}
            </div>

            {/* Content views based on step */}
            {currentStep === 0 && (
                <div className="card" style={{ maxWidth: "800px", margin: "0 auto" }}>
                    <div className="section-header">
                        <div>
                            <div className="section-title">Estimate</div>
                            <div style={{ fontSize: "13px", color: "var(--color-text-secondary)", marginTop: "4px" }}>Scope & cost — calculated from database</div>
                        </div>
                        <span className="badge badge-review">Pre-contract</span>
                    </div>

                    <div style={{ background: "var(--amber-50)", color: "var(--amber-800)", padding: "16px", borderRadius: "8px", fontSize: "14px", marginBottom: "24px", fontWeight: "500" }}>
                        This estimate was automatically generated from the initial values sent during project creation.
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" }}>
                        <div style={{ background: "var(--color-background-secondary)", padding: "16px", borderRadius: "8px" }}>
                            <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "4px" }}>Base scope</div>
                            <div style={{ fontSize: "18px", fontWeight: "600", color: "var(--color-text-primary)" }}>{fmt(base)}</div>
                            <div style={{ fontSize: "12px", color: "var(--color-text-tertiary)", marginTop: "4px" }}>Labor + materials</div>
                        </div>
                        <div style={{ background: "var(--color-background-secondary)", padding: "16px", borderRadius: "8px" }}>
                            <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "4px" }}>Contingency ({financeData.estimate.contingency_pct}%)</div>
                            <div style={{ fontSize: "18px", fontWeight: "600", color: "var(--color-text-primary)" }}>{fmt(cont)}</div>
                            <div style={{ fontSize: "12px", color: "var(--color-text-tertiary)", marginTop: "4px" }}>For unknowns</div>
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "32px", borderTop: "1px solid var(--color-border-primary)", paddingTop: "24px" }}>
                        <button className="btn btn-primary" onClick={() => setCurrentStep(1)}>Convert to contract <ArrowRight size={16} /></button>
                    </div>
                </div>
            )}

            {currentStep === 1 && (
                <div className="card" style={{ maxWidth: "800px", margin: "0 auto" }}>
                    <div className="section-header">
                        <div>
                            <div className="section-title">Signed Contract</div>
                            <div style={{ fontSize: "13px", color: "var(--color-text-secondary)", marginTop: "4px" }}>Locks scope, price, schedule & payment terms</div>
                        </div>
                        <span className="badge badge-active">Binding</span>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" }}>
                        <div style={{ background: "var(--color-background-secondary)", padding: "16px", borderRadius: "8px" }}>
                            <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "4px" }}>Total Contract value</div>
                            <div style={{ fontSize: "18px", fontWeight: "600", color: "var(--color-text-primary)" }}>{fmt(contractValue)}</div>
                        </div>
                        <div style={{ background: "var(--color-background-secondary)", padding: "16px", borderRadius: "8px" }}>
                            <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", marginBottom: "4px" }}>Retainage Locked</div>
                            <div style={{ fontSize: "18px", fontWeight: "600", color: "var(--color-text-primary)" }}>{financeData.estimate.retainage_pct}%</div>
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: "12px", justifyContent: "space-between", marginTop: "32px", borderTop: "1px solid var(--color-border-primary)", paddingTop: "24px" }}>
                        <button className="btn" onClick={() => setCurrentStep(0)}>Back</button>
                        <button className="btn btn-primary" onClick={() => setCurrentStep(2)}>Start billing draws <ArrowRight size={16} /></button>
                    </div>
                </div>
            )}

            {currentStep >= 2 && (
                <div className="card" style={{ maxWidth: "800px", margin: "0 auto" }}>
                    <div className="section-header">
                        <div>
                            <div className="section-title">Financials Overview</div>
                            <div style={{ fontSize: "13px", color: "var(--color-text-secondary)", marginTop: "4px" }}>Change Orders and Invoices</div>
                        </div>
                        <span className="badge badge-active">Active</span>
                    </div>

                    <div style={{ marginBottom: "24px" }}>
                        <h4 style={{ fontSize: "15px", marginBottom: "12px" }}>Change Orders</h4>
                        <div className="table-wrap">
                            <table>
                                <thead><tr><th>Description</th><th>Amount</th><th>Status</th></tr></thead>
                                <tbody>
                                    {financeData.change_orders.length === 0 ? (
                                        <tr><td colSpan="3" style={{ color: "var(--color-text-secondary)" }}>No change orders found.</td></tr>
                                    ) : financeData.change_orders.map(c => (
                                        <tr key={c.id}>
                                            <td>{c.description}</td>
                                            <td style={{ color: "var(--coral-600)" }}>{fmt(c.amount)}</td>
                                            <td><span className="badge badge-active">{c.status}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: "12px", justifyContent: "space-between", marginTop: "32px", borderTop: "1px solid var(--color-border-primary)", paddingTop: "24px" }}>
                        <button className="btn" onClick={() => setCurrentStep(currentStep - 1)}>Back</button>
                        {currentStep < 4 ?
                            <button className="btn btn-primary" onClick={() => setCurrentStep(currentStep + 1)}>Next Step <ArrowRight size={16} /></button> :
                            <span style={{ color: 'var(--teal-600)', fontWeight: "600" }}>Project Closed Out</span>
                        }
                    </div>
                </div>
            )}

        </div>
    );
}
