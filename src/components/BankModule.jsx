import React, { useState } from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const BankModule = ({ onBack }) => {
    const [accounts, setAccounts] = useLocalStorage('comptalink_bank_accounts', [
        { id: 1, name: 'CBAO Sénégal', type: 'Courant', balance: 2850000, color: '#1A237E' },
        { id: 2, name: 'Wave Business', type: 'Mobile Money', balance: 1250000, color: '#4F46E5' },
        { id: 3, name: 'Orange Money', type: 'Mobile Money', balance: 400000, color: '#FF6600' },
    ]);

    const transactions = [
        { id: 101, date: 'Aujourd\'hui', label: 'Virement Client SARL', amount: 850000, account: 'CBAO Sénégal', type: 'credit' },
        { id: 102, date: 'Hier', label: 'Paiement Fournisseur Bureau', amount: -125000, account: 'Wave Business', type: 'debit' },
        { id: 103, date: '01 Fév', label: 'Encaissement CASH', amount: 50000, account: 'Orange Money', type: 'credit' },
    ];

    const [isSyncing, setIsSyncing] = useState(false);

    const handleSync = () => {
        setIsSyncing(true);
        setTimeout(() => setIsSyncing(false), 2000);
    };

    const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

    return (
        <div className="container animate-fade-in" style={{ padding: '1rem', paddingBottom: '5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <Button variant="secondary" onClick={onBack} style={{ marginRight: '1rem', padding: '0.6rem' }}>
                        ←
                    </Button>
                    <h2 style={{ fontSize: '1.75rem' }}>Gestion Bancaire</h2>
                </div>
                <Button variant="accent" onClick={handleSync} disabled={isSyncing} style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}>
                    {isSyncing ? 'Synchronisation...' : '🔄 Actualiser'}
                </Button>
            </div>

            <Card className="gradient-bg" style={{ marginBottom: '2rem', padding: '2rem', textAlign: 'center' }}>
                <div style={{ opacity: 0.8, fontSize: '0.9rem', marginBottom: '0.5rem' }}>LIQUIDITÉ TOTALE DISPONIBLE</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{totalBalance.toLocaleString()} <span style={{ fontSize: '1rem' }}>CFA</span></div>
            </Card>

            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem' }}>Comptes Connectés</h3>
            <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem', marginBottom: '1rem' }}>
                {accounts.map(acc => (
                    <Card key={acc.id} style={{ minWidth: '220px', flexShrink: 0, borderTop: `5px solid ${acc.color}`, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{acc.name}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{acc.type}</div>
                        </div>
                        <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                            {acc.balance.toLocaleString()}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--color-secondary)', fontWeight: 600 }}>SYNC OK</div>
                    </Card>
                ))}
                <Card style={{ minWidth: '150px', flexShrink: 0, border: '2px dashed #CBD5E1', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'transparent' }}>
                    <div style={{ textAlign: 'center', color: '#64748B' }}>
                        <div style={{ fontSize: '1.5rem' }}>+</div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>Lier un compte</div>
                    </div>
                </Card>
            </div>

            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', marginTop: '1.5rem' }}>Flux Bancaires Récents</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {transactions.map(tx => (
                    <Card key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.25rem' }}>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div style={{
                                width: 40, height: 40, borderRadius: '50%',
                                background: tx.type === 'credit' ? '#ECFDF5' : '#FEF2F2',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem'
                            }}>
                                {tx.type === 'credit' ? '📥' : '📤'}
                            </div>
                            <div>
                                <div style={{ fontWeight: 700 }}>{tx.label}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{tx.date} • {tx.account}</div>
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 800, color: tx.type === 'credit' ? 'var(--color-secondary)' : '#EF4444' }}>
                                {tx.type === 'credit' ? '+' : ''}{tx.amount.toLocaleString()}
                            </div>
                            <Button style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', marginTop: '0.25rem', background: '#F1F5F9', color: 'var(--color-primary)', border: 'none' }}>
                                Pointer
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};
