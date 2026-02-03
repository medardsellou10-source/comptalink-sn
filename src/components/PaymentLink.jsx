import React, { useState } from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const PaymentLink = ({ onBack }) => {
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [linkGenerated, setLinkGenerated] = useState(false);
    const [paymentStep, setPaymentStep] = useState('idle'); // 'idle', 'link_copie', 'simulating_client', 'success'
    const [paymentMethod, setPaymentMethod] = useState(null); // 'wave', 'om'

    // Access shared data stores
    const [entries, setEntries] = useLocalStorage('comptalink_entries', []);
    const [accounts, setAccounts] = useLocalStorage('comptalink_bank_accounts', []);

    const handleGenerateLink = (e) => {
        e.preventDefault();
        setLinkGenerated(true);
        setPaymentStep('link_copie');
    };

    const simulateClientClick = () => {
        setPaymentStep('simulating_client');
    };

    const handlePayment = (method) => {
        setPaymentMethod(method);
        // Simulate API delay
        setTimeout(() => {
            // 1. Add funds to Bank Account
            const accountName = method === 'wave' ? 'Wave Business' : 'Orange Money';
            const updatedAccounts = accounts.map(acc =>
                acc.name === accountName ? { ...acc, balance: acc.balance + parseInt(amount) } : acc
            );
            setAccounts(updatedAccounts);

            // 2. Add Accounting Entry
            const newEntry = {
                id: Date.now(),
                date: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
                desc: `Encaissement Link - ${description}`,
                account: method === 'wave' ? '521300' : '521100', // 5213 Wave, 5211 OM (Exemple)
                debit: parseInt(amount),
                credit: 0,
                ref: `LNK-${Math.floor(Math.random() * 10000)}`
            };

            // Add Credit entry (Sales)
            const salesEntry = {
                id: Date.now() + 1,
                date: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
                desc: `Vente - ${description}`,
                account: '701100',
                debit: 0,
                credit: parseInt(amount),
                ref: `LNK-${Math.floor(Math.random() * 10000)}`
            };

            setEntries([newEntry, salesEntry, ...entries]);
            setPaymentStep('success');

        }, 2000);
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '1rem', paddingBottom: '5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
                <Button variant="secondary" onClick={onBack} style={{ marginRight: '1rem', padding: '0.6rem' }}>
                    ←
                </Button>
                <h2 style={{ fontSize: '1.75rem' }}>Lien de Paiement</h2>
            </div>

            {!linkGenerated ? (
                <Card>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>Créer une demande de paiement</h3>
                    <form onSubmit={handleGenerateLink} style={{ display: 'grid', gap: '1.25rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Montant à encaisser (XOF)</label>
                            <input
                                type="number"
                                className="input-field"
                                required
                                placeholder="Ex: 15000"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Motif / Description</label>
                            <input
                                type="text"
                                className="input-field"
                                required
                                placeholder="Ex: Acompte Commande #402"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>
                        <Button type="submit" variant="primary" style={{ marginTop: '0.5rem' }}>
                            Générer le Lien Unique 🔗
                        </Button>
                    </form>
                </Card>
            ) : (
                <div className="animate-fade-in">
                    {paymentStep === 'link_copie' && (
                        <Card style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔗</div>
                            <h3 style={{ marginBottom: '0.5rem' }}>Lien généré avec succès !</h3>
                            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                                Partagez ce lien avec votre client par WhatsApp ou SMS.
                            </p>
                            <div style={{ background: '#F1F5F9', padding: '1rem', borderRadius: '8px', fontFamily: 'monospace', marginBottom: '1.5rem', wordBreak: 'break-all', fontSize: '0.85rem' }}>
                                https://pay.comptalink.sn/{Math.floor(Math.random() * 1000000)}
                            </div>
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                <Button variant="secondary" onClick={() => alert('Lien copié !')}>
                                    📋 Copier le lien
                                </Button>
                                <Button variant="primary" onClick={simulateClientClick} style={{ background: 'var(--color-text-main)' }}>
                                    📱 Simuler la vue Client (Démo)
                                </Button>
                            </div>
                        </Card>
                    )}

                    {paymentStep === 'simulating_client' && (
                        <Card style={{ borderTop: '5px solid var(--color-accent)' }}>
                            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                                <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', letterSpacing: '1px' }}>PAYER À COMPTALINK DEMO</div>
                                <div style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0.5rem 0' }}>{parseInt(amount).toLocaleString()} <span style={{ fontSize: '1rem' }}>CFA</span></div>
                                <div style={{ fontSize: '0.9rem', color: 'var(--color-text-main)' }}>{description}</div>
                            </div>

                            <h4 style={{ fontSize: '0.9rem', marginBottom: '1rem', color: 'var(--color-text-muted)' }}>Choisir un moyen de paiement</h4>

                            <div style={{ display: 'grid', gap: '1rem' }}>
                                <button
                                    onClick={() => handlePayment('wave')}
                                    className="card-hover"
                                    style={{ display: 'flex', alignItems: 'center', padding: '1rem', border: '1px solid #E2E8F0', borderRadius: '12px', background: 'white', cursor: 'pointer', gap: '1rem' }}
                                >
                                    <div style={{ width: 40, height: 40, background: '#4F46E5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🌊</div>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{ fontWeight: 700 }}>Payer avec Wave</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Scan QR ou Redirection</div>
                                    </div>
                                </button>

                                <button
                                    onClick={() => handlePayment('om')}
                                    className="card-hover"
                                    style={{ display: 'flex', alignItems: 'center', padding: '1rem', border: '1px solid #E2E8F0', borderRadius: '12px', background: 'white', cursor: 'pointer', gap: '1rem' }}
                                >
                                    <div style={{ width: 40, height: 40, background: '#FF6600', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🟠</div>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{ fontWeight: 700 }}>Orange Money</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Code USSD Push #144#</div>
                                    </div>
                                </button>
                            </div>

                            <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                                <Button variant="secondary" onClick={() => setPaymentStep('link_copie')} style={{ fontSize: '0.8rem' }}>Annuler</Button>
                            </div>
                        </Card>
                    )}

                    {paymentStep === 'success' && (
                        <Card style={{ textAlign: 'center', padding: '3rem 1rem', background: '#ECFDF5', border: '1px solid #10B981' }}>
                            <div style={{ width: 80, height: 80, background: '#10B981', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', margin: '0 auto 1.5rem', color: 'white' }}>✓</div>
                            <h3 style={{ marginBottom: '0.5rem', color: '#065F46' }}>Paiement Réussi !</h3>
                            <p style={{ color: '#047857', marginBottom: '2rem' }}>
                                Vous avez reçu {parseInt(amount).toLocaleString()} CFA via {paymentMethod === 'wave' ? 'Wave' : 'Orange Money'}.
                            </p>
                            <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', fontSize: '0.9rem', marginBottom: '2rem' }}>
                                🧾 Écriture comptable générée automatiquement.<br />
                                🏦 Solde bancaire mis à jour.
                            </div>
                            <Button variant="primary" onClick={onBack} style={{ width: '100%', background: '#059669' }}>
                                Retour au Tableau de Bord
                            </Button>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
};
