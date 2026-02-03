import React, { useState, useEffect } from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { useLocalStorage } from '../hooks/useLocalStorage';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const PayrollCalculator = ({ onBack }) => {
    const [employees, setEmployees] = useLocalStorage('comptalink_employees', [
        { id: 1, name: 'Moussa Diop', role: 'Expert Comptable', brute: 850000, parts: 2 },
        { id: 2, name: 'Aminata Sow', role: 'Responsable Commerciale', brute: 500000, parts: 1.5 },
    ]);

    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editData, setEditData] = useState({ brute: 0, parts: 1 });
    const [newEmployee, setNewEmployee] = useState({ name: '', role: '', brute: 450000, parts: 1 });
    const [simulation, setSimulation] = useState({
        brute: 0,
        ipres_rg: 0,
        ipres_rcc: 0,
        ipm: 0,
        impot_ir: 0,
        trimf: 0,
        net: 0
    });

    const getInitials = (name) => {
        const parts = name.split(' ');
        // Handle titles like "Docteur" or multi-part names
        if (parts.length >= 2) {
            return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
        }
        return name.charAt(0).toUpperCase();
    };

    const calculatePayroll = (brut, parts = 1) => {
        const baseIpresRg = Math.min(brut, 360000);
        const ipresRg = Math.round(baseIpresRg * 0.056);
        let ipresRcc = 0;
        if (brut > 360000) {
            const baseIpresRcc = Math.min(brut, 1080000);
            ipresRcc = Math.round(baseIpresRcc * 0.024);
        }
        const ipm = Math.round(brut * 0.015);
        let trimf = 0;
        if (brut > 200000) trimf = 3000;
        let baseImposable = brut - ipresRg - ipresRcc - ipm - trimf;
        let tauxMoyen = 0;
        if (baseImposable > 700000) tauxMoyen = 0.20;
        else if (baseImposable > 400000) tauxMoyen = 0.12;
        else if (baseImposable > 200000) tauxMoyen = 0.08;

        let impotIr = Math.round((baseImposable * tauxMoyen) / parts);
        if (impotIr < 0) impotIr = 0;

        const totalRetenues = ipresRg + ipresRcc + ipm + trimf + impotIr;
        const net = brut - totalRetenues;

        return { brute: brut, ipres_rg: ipresRg, ipres_rcc: ipresRcc, ipm, trimf, impot_ir: impotIr, net };
    };

    const downloadPDF = () => {
        if (!selectedEmployee || !simulation) return;

        const doc = new jsPDF();
        const dateStr = "Février 2026";

        // Style header
        doc.setFontSize(22);
        doc.setTextColor(26, 35, 126); // Bleu Teranga
        doc.text("BULLETIN DE PAIE", 105, 20, { align: "center" });

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Période : ${dateStr}`, 105, 28, { align: "center" });

        // Entreprise & Salarié
        doc.setFontSize(12);
        doc.setTextColor(0);
        doc.setFont(undefined, 'bold');
        doc.text("Employeur:", 14, 45);
        doc.setFont(undefined, 'normal');
        doc.text("COMPTALINK SN - PME DEMO", 14, 52);
        doc.text("Dakar, Sénégal", 14, 58);

        doc.setFont(undefined, 'bold');
        doc.text("Salarié:", 120, 45);
        doc.setFont(undefined, 'normal');
        doc.text(`${selectedEmployee.name}`, 120, 52);
        doc.text(`${selectedEmployee.role}`, 120, 58);
        doc.text(`Parts: ${selectedEmployee.parts}`, 120, 64);

        // Table des rubriques
        autoTable(doc, {
            startY: 80,
            head: [['Rubrique', 'Base', 'Taux', 'Retenues / Montants']],
            body: [
                ['Salaire Brut', `${simulation.brute.toLocaleString()}`, '-', '-'],
                ['IPRES RG (Retraite)', `${Math.min(simulation.brute, 360000).toLocaleString()}`, '5.6%', `${simulation.ipres_rg.toLocaleString()}`],
                ['IPRES RCC (Cadres)', simulation.ipres_rcc > 0 ? `${Math.min(simulation.brute, 1080000).toLocaleString()}` : '-', simulation.ipres_rcc > 0 ? '2.4%' : '-', simulation.ipres_rcc > 0 ? `${simulation.ipres_rcc.toLocaleString()}` : '-'],
                ['IPM (Maladie)', `${simulation.brute.toLocaleString()}`, '1.5%', `${simulation.ipm.toLocaleString()}`],
                ['Impôt sur le Revenu (IR)', '-', 'Progressif', `${simulation.impot_ir.toLocaleString()}`],
                ['TRIMF', '-', 'Fixe', `${simulation.trimf.toLocaleString()}`],
            ],
            theme: 'striped',
            headStyles: { fillStyle: [26, 35, 126] },
        });

        // Total Net
        const finalY = (doc).lastAutoTable.finalY + 10;
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.text(`NET À PAYER : ${simulation.net.toLocaleString()} CFA`, 196, finalY, { align: "right" });

        // Save
        doc.save(`Bulletin_${selectedEmployee.name.replace(' ', '_')}_Fev_2026.pdf`);
    };

    const handleAddEmployee = (e) => {
        e.preventDefault();
        const id = employees.length > 0 ? Math.max(...employees.map(e => e.id)) + 1 : 1;
        const employeeToAdd = { ...newEmployee, id };
        setEmployees([...employees, employeeToAdd]);
        setNewEmployee({ name: '', role: '', brute: 450000, parts: 1 });
        setShowAddForm(false);
    };

    const handleDeleteEmployee = () => {
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer ${selectedEmployee.name} ?`)) {
            const updatedEmployees = employees.filter(emp => emp.id !== selectedEmployee.id);
            setEmployees(updatedEmployees);
            setSelectedEmployee(null);
            setIsEditing(false);
        }
    };

    const handleSave = () => {
        const updatedEmployees = employees.map(emp =>
            emp.id === selectedEmployee.id ? { ...emp, brute: editData.brute, parts: editData.parts } : emp
        );
        setEmployees(updatedEmployees);
        setSelectedEmployee({ ...selectedEmployee, brute: editData.brute, parts: editData.parts });
        setIsEditing(false);
    };

    useEffect(() => {
        if (selectedEmployee) {
            setSimulation(calculatePayroll(selectedEmployee.brute, selectedEmployee.parts));
            setEditData({ brute: selectedEmployee.brute, parts: selectedEmployee.parts });
        }
    }, [selectedEmployee]);

    return (
        <div className="container animate-fade-in" style={{ padding: '1rem', paddingBottom: '5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
                <Button variant="secondary" onClick={onBack} style={{ marginRight: '1rem', padding: '0.6rem' }}>
                    ←
                </Button>
                <h2 style={{ fontSize: '1.75rem' }}>Gestion du Personnel</h2>
            </div>

            {!selectedEmployee ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ fontSize: '1.25rem' }}>Liste du Personnel</h3>
                        <Button
                            variant={showAddForm ? "secondary" : "primary"}
                            onClick={() => setShowAddForm(!showAddForm)}
                            style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}
                        >
                            {showAddForm ? "Annuler" : "+ Nouveau Salarié"}
                        </Button>
                    </div>

                    {showAddForm && (
                        <Card className="animate-fade-in" style={{ borderLeft: '5px solid var(--color-secondary)', padding: '1.5rem' }}>
                            <h4 style={{ marginBottom: '1rem' }}>Recruter un nouveau collaborateur</h4>
                            <form onSubmit={handleAddEmployee} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                <div>
                                    <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>Nom complet</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        placeholder="ex: Babacar Sy"
                                        required
                                        value={newEmployee.name}
                                        onChange={e => setNewEmployee({ ...newEmployee, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>Poste / Fonction</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        placeholder="ex: Comptable Senior"
                                        required
                                        value={newEmployee.role}
                                        onChange={e => setNewEmployee({ ...newEmployee, role: e.target.value })}
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>Salaire Brut (XOF)</label>
                                        <input
                                            type="number"
                                            className="input-field"
                                            required
                                            value={newEmployee.brute}
                                            onChange={e => setNewEmployee({ ...newEmployee, brute: parseInt(e.target.value) || 0 })}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>Parts Fiscales</label>
                                        <input
                                            type="number"
                                            step="0.5"
                                            className="input-field"
                                            required
                                            value={newEmployee.parts}
                                            onChange={e => setNewEmployee({ ...newEmployee, parts: parseFloat(e.target.value) || 1 })}
                                        />
                                    </div>
                                </div>
                                <Button type="submit" variant="primary" style={{ background: 'var(--color-secondary)', width: '100%', marginTop: '0.5rem' }}>
                                    Confirmer le Recrutement
                                </Button>
                            </form>
                        </Card>
                    )}

                    {employees.length === 0 && !showAddForm && (
                        <Card style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                            <div style={{ fontSize: '3rem', opacity: 0.5 }}>👥</div>
                            <p style={{ color: 'var(--color-text-muted)', marginTop: '1rem' }}>Aucun salarié enregistré.</p>
                        </Card>
                    )}

                    {employees.map(emp => (
                        <Card key={emp.id} className="card-hover" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', padding: '1.25rem' }} onClick={() => setSelectedEmployee(emp)}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                                <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg, #E0E7FF 0%, #C7D2FE 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', fontWeight: 800, fontSize: '1.1rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                                    {getInitials(emp.name)}
                                </div>
                                <div style={{ overflow: 'hidden' }}>
                                    <div style={{ fontWeight: 700, fontSize: '1.05rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{emp.name}</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{emp.role}</div>
                                </div>
                            </div>
                            <div style={{ textAlign: 'right', minWidth: '100px' }}>
                                <div style={{ fontWeight: 800, color: 'var(--color-primary)', fontSize: '1.1rem' }}>
                                    {emp.brute.toLocaleString()}
                                </div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--color-secondary)', fontWeight: 600 }}>CFA / MOIS</div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="animate-fade-in">
                    <Card style={{ marginBottom: '1.5rem', borderTop: '6px solid var(--color-primary)', position: 'relative', overflow: 'hidden' }}>
                        {/* Decorative background element */}
                        <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '100px', height: '100px', background: 'var(--color-secondary)', opacity: 0.1, borderRadius: '50%' }}></div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', alignItems: 'flex-start' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{selectedEmployee.name}</h3>
                                <div style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                                    {selectedEmployee.role} • {isEditing ? (
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <input
                                                type="number"
                                                step="0.5"
                                                value={editData.parts}
                                                onChange={e => setEditData({ ...editData, parts: parseFloat(e.target.value) })}
                                                style={{ width: '50px', padding: '2px 5px', borderRadius: '4px', border: '1px solid #CBD5E1' }}
                                            /> Part(s)
                                        </span>
                                    ) : (
                                        <strong>{selectedEmployee.parts} Part(s)</strong>
                                    )}
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                    onClick={handleDeleteEmployee}
                                    style={{ background: '#FEE2E2', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}
                                    title="Supprimer cet employé"
                                >🗑️</button>
                                <button
                                    onClick={() => { setSelectedEmployee(null); setIsEditing(false); }}
                                    style={{ background: '#F1F5F9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#64748B' }}
                                >✕</button>
                            </div>
                        </div>

                        <div style={{ background: 'var(--color-bg)', padding: '1.25rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid var(--color-border)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>Salaire de Base Brut</span>
                                {isEditing ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <input
                                            type="number"
                                            value={editData.brute}
                                            onChange={e => {
                                                const newBrut = parseInt(e.target.value) || 0;
                                                setEditData({ ...editData, brute: newBrut });
                                                // Update simulation in real-time
                                                setSimulation(calculatePayroll(newBrut, editData.parts));
                                            }}
                                            style={{ textAlign: 'right', padding: '5px 10px', borderRadius: '8px', border: '2px solid var(--color-primary)', fontWeight: 800, fontSize: '1.1rem', width: '150px' }}
                                        />
                                        <span style={{ fontWeight: 800 }}>CFA</span>
                                    </div>
                                ) : (
                                    <span style={{ fontWeight: 800, fontSize: '1.25rem' }}>{simulation.brute.toLocaleString()} CFA</span>
                                )}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '0.75rem' }}>
                                <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>Charges Sociales (IPRES/IPM)</h4>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', marginBottom: '0.5rem' }}>
                                    <span>Cotis. Retraite</span>
                                    <span style={{ fontWeight: 600, color: '#EF4444' }}>- {(simulation.ipres_rg + simulation.ipres_rcc).toLocaleString()}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                                    <span>Assurance Maladie</span>
                                    <span style={{ fontWeight: 600, color: '#EF4444' }}>- {simulation.ipm.toLocaleString()}</span>
                                </div>
                            </div>

                            <div>
                                <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>Taxes & Impôts (DGI Sénégal)</h4>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', marginBottom: '0.5rem' }}>
                                    <span>Impôt sur le Revenu (IR)</span>
                                    <span style={{ fontWeight: 600, color: '#EF4444' }}>- {simulation.impot_ir.toLocaleString()}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                                    <span>TRIMF</span>
                                    <span style={{ fontWeight: 600, color: '#EF4444' }}>- {simulation.trimf.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>

                        <div style={{ padding: '1.5rem', background: 'linear-gradient(135deg, #1A237E 0%, #312E81 100%)', borderRadius: '16px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 10px 15px -3px rgba(49, 46, 129, 0.3)' }}>
                            <div>
                                <div style={{ fontSize: '0.85rem', opacity: 0.8, fontWeight: 500 }}>Net à Payer (XOF)</div>
                                <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{simulation.net.toLocaleString()}</div>
                            </div>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>💰</div>
                        </div>
                    </Card>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        {isEditing ? (
                            <>
                                <Button variant="secondary" onClick={() => { setIsEditing(false); setEditData({ brute: selectedEmployee.brute, parts: selectedEmployee.parts }); setSimulation(calculatePayroll(selectedEmployee.brute, selectedEmployee.parts)); }} style={{ background: '#F1F5F9', color: '#64748B', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
                                    ✖️ Annuler
                                </Button>
                                <Button variant="primary" onClick={handleSave} style={{ background: 'var(--color-secondary)' }}>
                                    ✅ Enregistrer
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button variant="secondary" onClick={() => setIsEditing(true)} style={{ background: '#F1F5F9', color: '#1E293B', border: '1px solid #E2E8F0', boxShadow: 'none' }}>
                                    ✏️ Modifier
                                </Button>
                                <Button variant="primary" onClick={downloadPDF}>
                                    📄 Bulletin PDF
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
