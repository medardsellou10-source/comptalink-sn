import React, { useState } from 'react';
import { Card } from './Card';
import { Button } from './Button';

export const FiscalityModule = ({ onBack }) => {
    const [activeTab, setActiveTab] = useState('calendar'); // 'calendar', 'tva', 'brs'
    const [tvaInput, setTvaInput] = useState({ ca_ht: '', deductible: '' });
    const [tvaResult, setTvaResult] = useState(null);

    const calculateTVA = () => {
        const ca = parseFloat(tvaInput.ca_ht) || 0;
        const ded = parseFloat(tvaInput.deductible) || 0;
        const tvaCollectee = ca * 0.18;
        const tvaApaye = Math.max(0, tvaCollectee - ded);
        setTvaResult({ collectee: tvaCollectee, a_payer: tvaApaye });
    };

    const deadlines = [
        { id: 1, type: 'TVA', date: '2026-02-15', status: 'pending', desc: 'Taxe sur la Valeur Ajoutée' },
        { id: 2, type: 'VRS', date: '2026-02-15', status: 'pending', desc: 'Versement Retenue Source' },
        { id: 3, type: 'IPRES', date: '2026-02-28', status: 'ok', desc: 'Cotisations Retraite' },
    ];

    return (
        <div className="container animate-fade-in" style={{ padding: '1rem', paddingBottom: '5rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
                <Button variant="secondary" onClick={onBack} style={{ marginRight: '1rem', padding: '0.5rem' }}>
                    ←
                </Button>
                <h2>Fiscalité & Alertes</h2>
            </div>

            {/* Navigation Tabs */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', overflowX: 'auto' }}>
                <button
                    className={`btn ${activeTab === 'calendar' ? 'btn-primary' : ''}`}
                    style={{ background: activeTab === 'calendar' ? 'var(--color-primary)' : 'white', color: activeTab === 'calendar' ? 'white' : 'var(--color-text-main)', border: '1px solid #eee' }}
                    onClick={() => setActiveTab('calendar')}
                >
                    📅 Calendrier
                </button>
                <button
                    className={`btn ${activeTab === 'tva' ? 'btn-primary' : ''}`}
                    style={{ background: activeTab === 'tva' ? 'var(--color-primary)' : 'white', color: activeTab === 'tva' ? 'white' : 'var(--color-text-main)', border: '1px solid #eee' }}
                    onClick={() => setActiveTab('tva')}
                >
                    🧮 Calculateur TVA
                </button>
            </div>

            {activeTab === 'calendar' && (
                <div className="animate-fade-in">
                    {/* Deadline Cards */}
                    <h3 style={{ marginBottom: '1rem' }}>Echéances fév. 2026</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {deadlines.map(item => (
                            <Card key={item.id} style={{ display: 'flex', borderLeft: item.status === 'pending' ? '4px solid #F59E0B' : '4px solid #10B981' }}>
                                <div style={{ marginRight: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: '60px', background: '#F3F4F6', borderRadius: '8px', padding: '0.5rem' }}>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#6B7280' }}>FÉV</span>
                                    <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-main)' }}>{item.date.split('-')[2]}</span>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <h4 style={{ fontSize: '1.1rem', margin: 0 }}>{item.type}</h4>
                                        {item.status === 'pending' && <span style={{ fontSize: '0.8rem', background: '#FEF3C7', color: '#D97706', padding: '0.2rem 0.5rem', borderRadius: '12px' }}>À faire</span>}
                                        {item.status === 'ok' && <span style={{ fontSize: '0.8rem', background: '#D1FAE5', color: '#059669', padding: '0.2rem 0.5rem', borderRadius: '12px' }}>Payé</span>}
                                    </div>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', margin: '0.25rem 0' }}>{item.desc}</p>
                                </div>
                            </Card>
                        ))}
                    </div>

                    <div className="card" style={{ marginTop: '2rem', background: '#FFFBEB', borderColor: '#FCD34D' }}>
                        <h4 style={{ color: '#D97706', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>⚠️ ALERTE DISA</h4>
                        <p style={{ fontSize: '0.9rem', color: '#B45309' }}>La Déclaration Individuelle des Salaires Annuels doit être préparée avant le 30 avril.</p>
                    </div>
                </div>
            )}

            {activeTab === 'tva' && (
                <div className="animate-fade-in">
                    <Card>
                        <h3 style={{ marginBottom: '1rem' }}>Simulateur Rapide TVA (18%)</h3>
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Chiffre d'Affaires HT (Mois)</label>
                                <input
                                    type="number"
                                    className="input-field"
                                    placeholder="Ex: 5000000"
                                    value={tvaInput.ca_ht}
                                    onChange={(e) => setTvaInput({ ...tvaInput, ca_ht: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.5rem' }}>TVA Déductible (Achats)</label>
                                <input
                                    type="number"
                                    className="input-field"
                                    placeholder="Ex: 150000"
                                    value={tvaInput.deductible}
                                    onChange={(e) => setTvaInput({ ...tvaInput, deductible: e.target.value })}
                                />
                            </div>
                            <Button onClick={calculateTVA} style={{ width: '100%' }}>Calculer</Button>
                        </div>

                        {tvaResult && (
                            <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#F0F9FF', borderRadius: '8px', border: '1px solid #BAE6FD' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <span>TVA Collectée (Ventes):</span>
                                    <span style={{ fontWeight: 600 }}>{tvaResult.collectee.toLocaleString()} CFA</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: '#059669' }}>
                                    <span>- TVA Déductible:</span>
                                    <span>{parseFloat(tvaInput.deductible || 0).toLocaleString()} CFA</span>
                                </div>
                                <hr style={{ borderColor: '#BAE6FD', opacity: 0.5 }} />
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '1.2rem', color: 'var(--color-primary)', fontWeight: 700 }}>
                                    <span>NET À PAYER:</span>
                                    <span>{tvaResult.a_payer.toLocaleString()} CFA</span>
                                </div>
                            </div>
                        )}
                    </Card>
                </div>
            )}

        </div>
    );
};
