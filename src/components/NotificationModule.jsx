import React, { useState } from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const NotificationModule = ({ onBack }) => {
    const [notifications, setNotifications] = useLocalStorage('comptalink_notifications', [
        { id: 1, title: 'Échéance TVA', body: 'Votre déclaration de TVA pour Janvier doit être déposée avant le 15 Février.', date: 'Il y a 2h', type: 'urgent', read: false },
        { id: 2, title: 'Nouveau Document', body: 'L\'IA a extrait les données de la facture SENELEC #42. Veuillez valider.', date: 'Hier', type: 'info', read: true },
        { id: 3, title: 'Alerte Trésorerie', body: 'Le solde de votre compte Orange Money est inférieur à 50 000 CFA.', date: '01 Fév', type: 'warning', read: false },
        { id: 4, title: 'Paie Générée', body: 'Les bulletins de paie du mois de Février sont disponibles pour téléchargement.', date: '01 Fév', type: 'success', read: true },
    ]);

    const markAllAsRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    const deleteNotification = (id) => {
        setNotifications(notifications.filter(n => n.id !== id));
    };

    const getIcon = (type) => {
        switch (type) {
            case 'urgent': return '🚨';
            case 'warning': return '⚠️';
            case 'success': return '✅';
            case 'info': return 'ℹ️';
            default: return '🔔';
        }
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '1rem', paddingBottom: '5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <Button variant="secondary" onClick={onBack} style={{ marginRight: '1rem', padding: '0.6rem' }}>
                        ←
                    </Button>
                    <h2 style={{ fontSize: '1.75rem' }}>Notifications</h2>
                </div>
                <button onClick={markAllAsRead} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}>
                    Tout marquer lu
                </button>
            </div>

            {notifications.length === 0 ? (
                <Card style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }}>📭</div>
                    <p style={{ color: 'var(--color-text-muted)' }}>Aucune notification pour le moment.</p>
                </Card>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {notifications.map(n => (
                        <Card
                            key={n.id}
                            style={{
                                padding: '1.25rem',
                                borderLeft: `4px solid ${n.read ? '#E2E8F0' : (n.type === 'urgent' ? '#EF4444' : 'var(--color-primary)')}`,
                                background: n.read ? '#FCFDFF' : 'white',
                                opacity: n.read ? 0.8 : 1,
                                position: 'relative'
                            }}
                        >
                            <div style={{ display: 'flex', gap: '1.25rem' }}>
                                <div style={{ width: 44, height: 44, borderRadius: '12px', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                                    {getIcon(n.type)}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ fontWeight: 700, fontSize: '1rem', color: n.read ? 'var(--color-text-muted)' : 'var(--color-text-main)' }}>{n.title}</div>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{n.date}</span>
                                    </div>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginTop: '0.5rem', lineHeight: '1.4' }}>{n.body}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => deleteNotification(n.id)}
                                style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: '#CBD5E1', cursor: 'pointer', fontSize: '1.1rem' }}
                            >✕</button>
                        </Card>
                    ))}
                </div>
            )}

            <div style={{ marginTop: '2.5rem' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>Paramètres d'Alerte</h3>
                <Card>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <span>Notifications par SMS (Wave/Orange)</span>
                        <input type="checkbox" defaultChecked />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <span>Alertes Fiscales (J-3)</span>
                        <input type="checkbox" defaultChecked />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Rapports Hebdomadaires Email</span>
                        <input type="checkbox" />
                    </div>
                </Card>
            </div>
        </div>
    );
};
