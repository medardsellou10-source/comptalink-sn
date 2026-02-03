import React, { useState } from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const InventoryModule = ({ onBack }) => {
    const [products, setProducts] = useLocalStorage('comptalink_inventory', [
        { id: 1, name: 'Riz Parfumé (Sac 50kg)', quantity: 45, price: 22000, minStock: 10 },
        { id: 2, name: 'Huile bidon 20L', quantity: 5, price: 18500, minStock: 8 },
        { id: 3, name: 'Sucre en poudre (kg)', quantity: 120, price: 600, minStock: 50 },
    ]);

    const [showAddForm, setShowAddForm] = useState(false);
    const [newProduct, setNewProduct] = useState({ name: '', quantity: 0, price: 0, minStock: 5 });

    const handleAddProduct = (e) => {
        e.preventDefault();
        const id = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        setProducts([...products, { ...newProduct, id }]);
        setNewProduct({ name: '', quantity: 0, price: 0, minStock: 5 });
        setShowAddForm(false);
    };

    const updateStock = (id, delta) => {
        setProducts(products.map(p => {
            if (p.id === id) {
                const newQty = Math.max(0, p.quantity + delta);
                return { ...p, quantity: newQty };
            }
            return p;
        }));
    };

    const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);

    return (
        <div className="container animate-fade-in" style={{ padding: '1rem', paddingBottom: '5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <Button variant="secondary" onClick={onBack} style={{ marginRight: '1rem', padding: '0.6rem' }}>
                        ←
                    </Button>
                    <h2 style={{ fontSize: '1.75rem' }}>Gestion des Stocks</h2>
                </div>
                <Button
                    variant={showAddForm ? "secondary" : "primary"}
                    onClick={() => setShowAddForm(!showAddForm)}
                >
                    {showAddForm ? 'Annuler' : '+ Nouveau Produit'}
                </Button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <Card className="gradient-bg" style={{ color: 'white' }}>
                    <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>VALEUR DU STOCK</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{totalValue.toLocaleString()} CFA</div>
                </Card>
                <Card style={{ borderLeft: '5px solid #EF4444' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>ALERTE RUPTURE</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#EF4444' }}>
                        {products.filter(p => p.quantity <= p.minStock).length} <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>Articles</span>
                    </div>
                </Card>
            </div>

            {showAddForm && (
                <Card className="animate-fade-in" style={{ marginBottom: '1.5rem', border: '1px solid var(--color-primary)' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Ajouter une référence</h3>
                    <form onSubmit={handleAddProduct} style={{ display: 'grid', gap: '1rem' }}>
                        <div>
                            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Nom du produit</label>
                            <input
                                type="text" className="input-field" required
                                value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                            />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                            <div>
                                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Prix</label>
                                <input
                                    type="number" className="input-field" required
                                    value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: parseInt(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Qté Init.</label>
                                <input
                                    type="number" className="input-field" required
                                    value={newProduct.quantity} onChange={e => setNewProduct({ ...newProduct, quantity: parseInt(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Min.</label>
                                <input
                                    type="number" className="input-field" required
                                    value={newProduct.minStock} onChange={e => setNewProduct({ ...newProduct, minStock: parseInt(e.target.value) })}
                                />
                            </div>
                        </div>
                        <Button type="submit" variant="primary">Enregistrer</Button>
                    </form>
                </Card>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {products.map(p => (
                    <Card key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '1rem' }}>{p.name}</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                {p.price.toLocaleString()} CFA • Seuil: {p.minStock}
                            </div>
                            {p.quantity <= p.minStock && (
                                <span style={{ fontSize: '0.7rem', background: '#FEF2F2', color: '#EF4444', padding: '2px 6px', borderRadius: '4px', fontWeight: 700, display: 'inline-block', marginTop: '0.25rem' }}>
                                    ⚠️ STOCK FAIBLE
                                </span>
                            )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{p.quantity}</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>Unités</div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                <button
                                    onClick={() => updateStock(p.id, 1)}
                                    style={{ width: '28px', height: '28px', borderRadius: '6px', border: '1px solid #CBD5E1', background: 'white', cursor: 'pointer', fontWeight: 'bold', color: 'var(--color-secondary)' }}
                                >+</button>
                                <button
                                    onClick={() => updateStock(p.id, -1)}
                                    style={{ width: '28px', height: '28px', borderRadius: '6px', border: '1px solid #CBD5E1', background: 'white', cursor: 'pointer', fontWeight: 'bold', color: '#EF4444' }}
                                >-</button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};
