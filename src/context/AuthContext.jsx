import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is already logged in (persistence)
        const savedUser = localStorage.getItem('comptalink_user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        setLoading(true);
        // Simulate API call to a secure backend
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (password === 'password') { // Demo logic
                    const userData = {
                        id: 'user_123',
                        email,
                        name: 'Moussa Diop',
                        role: 'ADMIN', // ADMIN, EDITOR, VIEWER
                        avatar: `https://ui-avatars.com/api/?name=${email}&background=1A237E&color=fff`
                    };
                    setUser(userData);
                    localStorage.setItem('comptalink_user', JSON.stringify(userData));
                    resolve(userData);
                } else {
                    reject(new Error('Identifiants invalides'));
                }
                setLoading(false);
            }, 1000);
        });
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('comptalink_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
