import React, { useState } from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const AccountingEntries = ({ onBack }) => {
    const [filter, setFilter] = useState('all');
    const [entries, setEntries] = useLocalStorage('comptalink_entries', [
        { id: 1, date: '03 Fév 2026', desc: 'Achat Fournitures Bureau', account: '601100', debit: 45000, credit: 0, ref: 'FAC-2026-001' },
        { id: 2, date: '03 Fév 2026', desc: 'Règlement Fournisseur SENELEC', account: '401100', debit: 0, credit: 45000, ref: 'BC-2026-042' },
        { id: 3, date: '02 Fév 2026', desc: 'Ventes Marchandises (Client X)', account: '701100', debit: 0, credit: 1200000, ref: 'FAV-2026-005' },
        { id: 4, date: '02 Fév 2026', desc: 'Versement Client X (Wave)', account: '521300', debit: 1200000, credit: 0, ref: 'WAV-89231' },
        { id: 5, date: '01 Fév 2026', desc: 'Salaire Moussa Diop fév.', account: '661100', debit: 450000, credit: 0, ref: 'PAIE-26-02' },
        { id: 6, date: '01 Fév 2026', desc: 'Charges Sociales IPRES', account: '664100', debit: 85000, credit: 0, ref: 'SOC-2026-02' },
    ]);

    return (
        <div className="container animate-fade-in" style={{ padding: '1rem', paddingBottom: '5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
                <Button variant="secondary" onClick={onBack} style={{ marginRight: '1rem', padding: '0.6rem' }}>
                    ←
                </Button>
                <h2 style={{ fontSize: '1.75rem' }}>Journal des Écritures</h2>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', overflowX: 'auto' }}>
                <button
                    onClick={() => setFilter('all')}
                    className={`btn ${filter === 'all' ? 'btn-primary' : ''} `}
                    style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', background: filter === 'all' ? '' : 'white', color: filter === 'all' ? '' : 'var(--color-primary)', border: '1px solid var(--color-border)' }}
                >
                    Tout
                </button>
                <button
                    onClick={() => setFilter('achats')}
                    className={`btn ${filter === 'achats' ? 'btn-primary' : ''} `}
                    style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', background: filter === 'achats' ? '' : 'white', color: filter === 'achats' ? '' : 'var(--color-primary)', border: '1px solid var(--color-border)' }}
                >
                    Achats
                </button>
                <button
                    onClick={() => setFilter('ventes')}
                    className={`btn ${filter === 'ventes' ? 'btn-primary' : ''} `}
                    style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', background: filter === 'ventes' ? '' : 'white', color: filter === 'ventes' ? '' : 'var(--color-primary)', border: '1px solid var(--color-border)' }}
                >
                    Ventes
                </button>
            </div>

            <Card style={{ padding: '0', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                        <thead>
                            <tr style={{ background: '#F8FAFC', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                                <th style={{ padding: '1rem' }}>Date</th>
                                <th style={{ padding: '1rem' }}>Libellé / Compte</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Débit</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Crédit</th>
                            </tr>
                        </thead>
                        <tbody>
                            {entries.map((entry, idx) => (
                                <tr key={entry.id} style={{ borderBottom: idx === entries.length - 1 ? 'none' : '1px solid #F1F5F9', transition: 'background 0.2s' }} className="table-row-hover">
                                    <td style={{ padding: '1rem', whiteSpace: 'nowrap' }}>
                                        <div style={{ fontWeight: 600 }}>{entry.date}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{entry.ref}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontWeight: 500, color: 'var(--color-text-main)' }}>{entry.desc}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)', fontFamily: 'monospace' }}>{entry.account}</div>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 700, color: entry.debit > 0 ? '#1E293B' : '#CBD5E1' }}>
                                        {entry.debit > 0 ? entry.debit.toLocaleString() : '-'}
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 700, color: entry.credit > 0 ? 'var(--color-secondary)' : '#CBD5E1' }}>
                                        {entry.credit > 0 ? entry.credit.toLocaleString() : '-'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>6 écritures affichées</div>
                <Button variant="accent" style={{ padding: '0.6rem 1.25rem' }}>Exporter Grand Livre</Button>
            </div>
        </div>
    );
};
