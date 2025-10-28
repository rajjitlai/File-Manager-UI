import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../utils/api.js';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);

    const login = async (email, password) => {
        try {
            // Make actual API call to login
            await api.login(email, password);
            const me = await api.me();
            setUser(me);
            setIsAuthenticated(true);
            return { success: true };
        } catch (e) {
            return { success: false, error: 'Invalid credentials' };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        setIsAuthenticated(false);
    };

    useEffect(() => {
        (async () => {
            try {
                const me = await api.me();
                setUser(me);
                setIsAuthenticated(true);
            } catch { }
        })();
    }, []);

    const value = {
        isAuthenticated,
        user,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};