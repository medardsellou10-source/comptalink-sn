import React from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts';
import { Card } from './Card';
import { Button } from './Button';

const dataCashflow = [
    { name: 'Sept', entries: 400000, exits: 240000 },
    { name: 'Oct', entries: 300000, exits: 139800 },
    { name: 'Nov', entries: 200000, exits: 980000 },
    { name: 'Déc', entries: 278000, exits: 390800 },
    { name: 'Jan', entries: 189000, exits: 480000 },
    { name: 'Fév', entries: 239000, exits: 380000 },
];

const dataExpenses = [
    { name: 'Salaires', value: 1150000 },
    { name: 'Loyer', value: 300000 },
    { name: 'Electricité', value: 45000 },
    { name: 'Fournitures', value: 25000 },
    { name: 'Taxes', value: 128000 },
];

const COLORS = ['#1A237E', '#00C853', '#FFD600', '#FF8042', '#8884d8'];

export const ReportingModule = ({ onBack }) => {
    return (
        <div className="container animate-fade-in" style={{ padding: '1rem', paddingBottom: '5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
                <Button variant="secondary" onClick={onBack} style={{ marginRight: '1rem', padding: '0.6rem' }}>
                    ←
                </Button>
                <h2 style={{ fontSize: '1.75rem' }}>Analyse & Performance</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Cashflow Chart */}
                <Card style={{ padding: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Flux de Trésorerie (6 mois)</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={dataCashflow}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} hide />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                    cursor={{ fill: 'rgba(26, 35, 126, 0.05)' }}
                                />
                                <Bar dataKey="entries" name="Entrées" fill="#00C853" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="exits" name="Sorties" fill="#1A237E" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Expense Distribution */}
                <Card style={{ padding: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Répartition des Dépenses</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={dataExpenses}
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {dataExpenses.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            {/* Evolution Area Chart */}
            <Card style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Évolution de l'Actif Net</h3>
                <div style={{ width: '100%', height: 250 }}>
                    <ResponsiveContainer>
                        <AreaChart data={dataCashflow}>
                            <defs>
                                <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#1A237E" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#1A237E" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="name" hide />
                            <Tooltip />
                            <Area type="monotone" dataKey="entries" stroke="#1A237E" strokeWidth={3} fillOpacity={1} fill="url(#colorNet)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <Card style={{ background: '#EEF2FF', border: 'none', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 600 }}>CA TOTAL ANNUEL</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.5rem' }}>14 250 000 <span style={{ fontSize: '0.8rem' }}>CFA</span></div>
                </Card>
                <Card style={{ background: '#ECFDF5', border: 'none', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 600 }}>MARGE NETTE MOY.</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.5rem' }}>24%</div>
                </Card>
                <Card style={{ background: '#FFF7ED', border: 'none', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.8rem', color: '#C2410C', fontWeight: 600 }}>RATIO D'ENDETTEMENT</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.5rem' }}>12.5%</div>
                </Card>
            </div>
        </div>
    );
};
