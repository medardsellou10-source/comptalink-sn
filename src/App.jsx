import { useState, useEffect } from 'react';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Card } from './components/Card';
import { Button } from './components/Button';
import { PayrollCalculator } from './components/PayrollCalculator';
import { DocumentScanner } from './components/DocumentScanner';
import { FiscalityModule } from './components/FiscalityModule';
import { AccountingEntries } from './components/AccountingEntries';
import { ReportingModule } from './components/ReportingModule';
import { BankModule } from './components/BankModule';
import { NotificationModule } from './components/NotificationModule';
import { InventoryModule } from './components/InventoryModule';
import { PaymentLink } from './components/PaymentLink';

function AppContent() {
  const { user, login, logout, loading } = useAuth();
  const [view, setView] = useState('dashboard'); // Default to dashboard, login view handles redirection
  const [notifications] = useLocalStorage('comptalink_notifications', []);
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    if (!user && !loading) {
      setView('login');
    } else if (user && view === 'login') {
      setView('dashboard');
    }
  }, [user, loading, view]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const email = e.target[0].value;
    const password = e.target[1].value;
    try {
      await login(email, password);
      setView('dashboard');
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>Chargement...</div>;

  // View Router
  if (view === 'payment') return <PaymentLink onBack={() => setView('dashboard')} />;
  if (view === 'inventory') return <InventoryModule onBack={() => setView('dashboard')} />;
  if (view === 'notifications') return <NotificationModule onBack={() => setView('dashboard')} />;
  if (view === 'bank') return <BankModule onBack={() => setView('dashboard')} />;
  if (view === 'login' && !user) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #EEF2FF 0%, #C7D2FE 100%)',
        padding: '1.25rem'
      }}>
        <Card className="animate-fade-in" style={{ width: '100%', maxWidth: '420px', padding: '3rem', boxShadow: 'var(--shadow-xl)', border: 'none' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>⚡</div>
            <h1 style={{ fontSize: '2.25rem', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>
              ComptaLink<span style={{ color: 'var(--color-secondary)' }}>SN</span>
            </h1>
            <p style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>La fintech au service du Sénégal</p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-main)' }}>Email Professionnel</label>
              <input type="email" defaultValue="admin@cabinet.sn" className="input-field" required />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-main)' }}>Mot de passe</label>
              <input type="password" defaultValue="password" className="input-field" required />
            </div>

            <Button type="submit" variant="primary" style={{ padding: '1rem', marginTop: '0.5rem' }}>
              Se Connecter →
            </Button>
          </form>

          <div style={{ marginTop: '2.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
            Partenaire des cabinets agréés au Sénégal
          </div>
        </Card>
      </div>
    );
  }

  if (view === 'reporting') return <ReportingModule onBack={() => setView('dashboard')} />;
  if (view === 'journal') return <AccountingEntries onBack={() => setView('dashboard')} />;
  if (view === 'fiscality') return <FiscalityModule onBack={() => setView('dashboard')} />;
  if (view === 'scanner') return <DocumentScanner onBack={() => setView('dashboard')} />;
  if (view === 'payroll') return <PayrollCalculator onBack={() => setView('dashboard')} />;

  if (view === 'dashboard' && user) {
    return (
      <div className="dashboard-layout animate-fade-in">
        <header style={{
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(12px)',
          padding: '1rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}>
          <div style={{ fontWeight: 800, color: 'var(--color-primary)', fontSize: '1.4rem', fontFamily: 'var(--font-heading)' }}>
            ComptaLink<span style={{ color: 'var(--color-secondary)' }}>SN</span>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button
              onClick={() => setView('notifications')}
              style={{
                position: 'relative', background: 'none', border: 'none', fontSize: '1.4rem',
                cursor: 'pointer', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginRight: '0.25rem'
              }}
            >
              🔔
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute', top: '5px', right: '5px', background: '#EF4444',
                  color: 'white', borderRadius: '50%', width: '18px', height: '18px',
                  fontSize: '0.7rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: '2px solid white'
                }}>
                  {unreadCount}
                </span>
              )}
            </button>
            <Button variant="secondary" onClick={() => setView('scanner')} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
              + Scanner
            </Button>
            <div onClick={logout} style={{ width: 38, height: 38, borderRadius: '12px', background: '#F1F5F9', border: '2px solid var(--color-primary)', overflow: 'hidden', cursor: 'pointer' }} title="Déconnexion">
              <img src={user.avatar} alt="User" style={{ width: '100%' }} />
            </div>
          </div>
        </header>

        <main className="container" style={{ padding: '1.5rem 1rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.8rem' }}>Bonjour, {user.name.split(' ')[0]} 👋</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>Voici l'état de vos finances aujourd'hui.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
            <Card className="glass-effect" onClick={() => setView('reporting')} style={{ borderLeft: '6px solid var(--color-primary)', cursor: 'pointer' }}>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Trésorerie Actuelle</div>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-primary)', margin: '0.75rem 0' }}>
                4 500 000 <span style={{ fontSize: '1rem', fontWeight: 600 }}>CFA</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
                <span style={{ background: 'rgba(0, 200, 83, 0.1)', padding: '2px 8px', borderRadius: '20px' }}>▲ +12%</span>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 400 }}>Détails analytiques →</span>
              </div>
            </Card>

            <Card className="glass-effect" style={{ borderLeft: '6px solid #EF4444' }}>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Prochaine TVA</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1E293B', margin: '0.75rem 0' }}>
                15 Février
              </div>
              <Button
                variant="accent"
                style={{ width: '100%', marginTop: '0.5rem', borderRadius: '10px' }}
                onClick={() => setView('fiscality')}
              >
                Gérer le Calendrier
              </Button>
            </Card>
          </div>

          <h3 style={{ marginBottom: '1.25rem', fontSize: '1.3rem' }}>Outils & Services</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2.5rem' }}>
            {[
              { label: 'Scanner', icon: '📸', view: 'scanner' },
              { label: 'Paie', icon: '👥', view: 'payroll' },
              { label: 'Stocks', icon: '📦', view: 'inventory' },
              { label: 'Paiement', icon: '🔗', view: 'payment' },
              { label: 'Journal', icon: '📒', view: 'journal' },
              { label: 'Analyses', icon: '📊', view: 'reporting' },
              { label: 'Fiscalité', icon: '🏛️', view: 'fiscality' },
              { label: 'Banques', icon: '🏦', view: 'bank' }
            ].map(mod => (
              <button
                key={mod.label}
                className="card card-hover"
                onClick={() => setView(mod.view)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', padding: '1rem', border: '1px solid var(--color-border)', cursor: 'pointer', background: 'white' }}
              >
                <span style={{ fontSize: '1.75rem' }}>{mod.icon}</span>
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--color-text-main)' }}>{mod.label}</span>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.3rem' }}>Écritures Récentes</h3>
            <button onClick={() => setView('journal')} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}>Voir tout</button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { id: 1, label: 'Facture SENELEC #42', date: 'Aujourd\'hui', amount: '-45 000', type: 'expense', cat: 'Électricité' },
              { id: 2, label: 'Paiement Wave - Client X', date: 'Hier', amount: '+1 200 000', type: 'income', cat: 'Services' },
              { id: 3, label: 'Bulletins de Paie - Fév', date: '01 Fév', amount: '-1 150 000', type: 'expense', cat: 'Salaires' }
            ].map(item => (
              <Card key={item.id} style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: 'none', background: 'white' }}>
                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '12px', background: item.type === 'income' ? '#ECFDF5' : '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                    {item.type === 'income' ? '💰' : '💸'}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>{item.label}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{item.date} • {item.cat}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: item.type === 'income' ? 'var(--color-secondary)' : 'var(--color-text-main)' }}>
                    {item.amount}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>CFA</div>
                </div>
              </Card>
            ))}
          </div>

        </main>
      </div>
    );
  }

  // Login View (Remains centered)
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #EEF2FF 0%, #C7D2FE 100%)',
      padding: '1.25rem'
    }}>
      <Card className="animate-fade-in" style={{ width: '100%', maxWidth: '420px', padding: '3rem', boxShadow: 'var(--shadow-xl)', border: 'none' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>⚡</div>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>
            ComptaLink<span style={{ color: 'var(--color-secondary)' }}>SN</span>
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>La fintech au service du Sénégal</p>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-main)' }}>Email Professionnel</label>
            <input type="email" defaultValue="admin@cabinet.sn" className="input-field" required />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-main)' }}>Mot de passe</label>
            <input type="password" defaultValue="password" className="input-field" required />
          </div>

          <Button type="submit" variant="primary" style={{ padding: '1rem', marginTop: '0.5rem' }}>
            Se Connecter →
          </Button>
        </form>

        <div style={{ marginTop: '2.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
          Partenaire des cabinets agréés au Sénégal
        </div>
      </Card>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
