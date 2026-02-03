import React, { useState, useRef } from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Tesseract from 'tesseract.js';

export const DocumentScanner = ({ onBack }) => {
    const [scannedDocuments, setScannedDocuments] = useLocalStorage('comptalink_docs', []);
    const [step, setStep] = useState('idle'); // 'idle', 'camera', 'processing', 'review'
    const [scannedData, setScannedData] = useState(null);
    const [docType, setDocType] = useState('invoice'); // 'invoice' or 'payslip'
    const [progress, setProgress] = useState(0);
    const fileInputRef = useRef(null);

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setStep('processing');
        setProgress(0);

        Tesseract.recognize(
            file,
            'fra', // French language
            {
                logger: m => {
                    if (m.status === 'recognizing text') {
                        setProgress(Math.round(m.progress * 100));
                    }
                }
            }
        ).then(({ data: { text } }) => {
            console.log("OCR Result:", text);

            let extractedData = {};
            const lines = text.split('\n');
            const amountMatch = text.match(/(\d+[\s,.]\d{3})|(\d{4,})/);

            if (docType === 'invoice') {
                const nineaMatch = text.match(/\d{9}/);
                const supplierMatch = lines[0] || 'Inconnu';
                extractedData = {
                    type: 'invoice',
                    supplier: supplierMatch.substring(0, 30),
                    date: new Date().toISOString().split('T')[0],
                    amount: amountMatch ? parseInt(amountMatch[0].replace(/\s/g, '')) : 0,
                    ninea: nineaMatch ? nineaMatch[0] : 'SN-000-1234',
                    category: 'Charges',
                    rawText: text
                };
            } else {
                // Payslip Logic
                const nameMatch = lines.find(l => l.toUpperCase().includes('NOM') || l.length > 5);
                const netMatch = text.match(/NET\s*A\s*PAYER[\s:]*(\d+[\s,.]?\d*)/i);
                extractedData = {
                    type: 'payslip',
                    employee: nameMatch ? nameMatch.replace(/NOM|:|PRENOM/gi, '').trim().substring(0, 30) : 'Employé Inconnu',
                    date: new Date().toISOString().split('T')[0],
                    net_pay: netMatch ? parseInt(netMatch[1].replace(/\s/g, '')) : (amountMatch ? parseInt(amountMatch[0].replace(/\s/g, '')) : 0),
                    month: 'Février 2026',
                    rawText: text
                };
            }

            setScannedData(extractedData);
            setStep('review');
        }).catch(err => {
            console.error(err);
            alert("Erreur lors de l'analyse du document.");
            setStep('idle');
        });
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '1rem', paddingBottom: '5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
                <Button variant="secondary" onClick={onBack} style={{ marginRight: '1rem', padding: '0.5rem' }}>
                    ←
                </Button>
                <h2 style={{ fontSize: '1.5rem' }}>Scanner de Documents</h2>
            </div>

            {step === 'idle' && (
                <Card style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>📸</div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                        <Button
                            variant={docType === 'invoice' ? 'primary' : 'secondary'}
                            onClick={() => setDocType('invoice')}
                            style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
                        >
                            Facture / Reçu
                        </Button>
                        <Button
                            variant={docType === 'payslip' ? 'primary' : 'secondary'}
                            onClick={() => setDocType('payslip')}
                            style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
                        >
                            Bulletin de Paie
                        </Button>
                    </div>
                    <h3 style={{ marginBottom: '1rem' }}>Capturer {docType === 'invoice' ? 'une facture' : 'un bulletin'}</h3>
                    <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
                        {docType === 'invoice' ? 'Extraction automatique du NINEA et montants.' : 'Extraction automatique du Net à Payer et Nom.'}
                    </p>
                    <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        style={{ display: 'none' }}
                    />
                    <Button variant="primary" onClick={() => fileInputRef.current.click()} style={{ width: '100%', padding: '1.25rem' }}>
                        Démarrer la Capture (IA)
                    </Button>
                </Card>
            )}

            {step === 'processing' && (
                <Card style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                    <div style={{ position: 'relative', width: '100px', height: '100px', margin: '0 auto 2rem' }}>
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: '4px solid #F1F5F9', borderRadius: '50%' }}></div>
                        <div style={{
                            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                            border: '4px solid var(--color-primary)', borderRadius: '50%',
                            clipPath: `inset(0 ${100 - progress}% 0 0)`,
                            transition: 'clip-path 0.3s'
                        }}></div>
                        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontWeight: 800, color: 'var(--color-primary)' }}>
                            {progress}%
                        </div>
                    </div>
                    <h3 className="animate-pulse">Analyse IA en cours...</h3>
                    <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>Extraction des montants et NINEA</p>
                </Card>
            )}

            {step === 'review' && scannedData && (
                <div className="animate-fade-in">
                    <Card style={{ marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.75rem' }}>
                            Vérification des données ({scannedData.type === 'invoice' ? 'Facture' : 'Paie'})
                        </h3>
                        <div style={{ display: 'grid', gap: '1.25rem' }}>
                            {scannedData.type === 'invoice' ? (
                                <>
                                    <div>
                                        <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.5rem' }}>Fournisseur</label>
                                        <input type="text" className="input-field" value={scannedData.supplier} onChange={e => setScannedData({ ...scannedData, supplier: e.target.value })} />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div>
                                            <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.5rem' }}>Date</label>
                                            <input type="date" className="input-field" value={scannedData.date} onChange={e => setScannedData({ ...scannedData, date: e.target.value })} />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.5rem' }}>Montant TTC</label>
                                            <input type="number" className="input-field" value={scannedData.amount} onChange={e => setScannedData({ ...scannedData, amount: parseInt(e.target.value) })} />
                                        </div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.5rem' }}>NINEA Détecté</label>
                                        <input type="text" className="input-field" value={scannedData.ninea} onChange={e => setScannedData({ ...scannedData, ninea: e.target.value })} />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div>
                                        <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.5rem' }}>Employé</label>
                                        <input type="text" className="input-field" value={scannedData.employee} onChange={e => setScannedData({ ...scannedData, employee: e.target.value })} />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div>
                                            <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.5rem' }}>Mois</label>
                                            <input type="text" className="input-field" value={scannedData.month} onChange={e => setScannedData({ ...scannedData, month: e.target.value })} />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.5rem' }}>Net à Payer (XOF)</label>
                                            <input type="number" className="input-field" value={scannedData.net_pay} onChange={e => setScannedData({ ...scannedData, net_pay: parseInt(e.target.value) })} />
                                        </div>
                                    </div>
                                </>
                            )}

                            <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '10px' }}>
                                <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.5rem' }}>Commentaire</label>
                                <Button variant="secondary" style={{ width: '100%', background: 'white', border: '1px solid #E2E8F0', color: 'var(--color-text-main)', fontSize: '0.85rem' }}>
                                    🎤 Notes Vocales
                                </Button>
                            </div>
                        </div>
                    </Card>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <Button variant="secondary" onClick={() => setStep('idle')}>Recommencer</Button>
                        <Button variant="primary" onClick={() => {
                            setScannedDocuments([...scannedDocuments, { ...scannedData, id: Date.now() }]);
                            onBack();
                        }}>Confirmer & Archiver</Button>
                    </div>
                </div>
            )}
        </div>
    );
};
