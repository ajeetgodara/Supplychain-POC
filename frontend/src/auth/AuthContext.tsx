import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import api from '../api/axios';
import { API_CONFIG } from '../config';

// Interfaces based on chaincode user
export interface User {
    id: string;
    name: string;
    role: 'manufacturer' | 'wholesaler' | 'retailer' | 'buyer' | 'courier';
    token?: string; // JWT token
}

interface AuthContextType {
    user: User | null;
    login: (userId: string) => Promise<void>;
    register: (name: string, role: string) => Promise<{ userId: string }>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check local storage for existing session
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');

        if (storedUser && storedToken) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                console.error('Failed to parse user from local storage', e);
                logout();
            }
        }
        setIsLoading(false);
    }, []);

    const login = async (userId: string) => {
        setIsLoading(true);
        try {
            // Backend uses GET /getUser?id=...
            const response = await api.get(API_CONFIG.ROUTES.GET_USER, { params: { id: userId } });

            // The backend returns the user object directly: { id, name, role, ... }
            const userData = response.data;

            // Generate a dummy token since backend doesn't provide one in this PoC
            // In a real app, backend would return a JWT
            const token = 'dummy-jwt-token';

            // Backend returns capitalized keys (ID, Name, Role), but frontend expects lowercase
            const normalizedUser = {
                id: userData.ID || userData.id,
                name: userData.Name || userData.name,
                role: (userData.Role || userData.role || '').toLowerCase() as User['role'],
                token: token
            };

            setUser(normalizedUser);
            localStorage.setItem('user', JSON.stringify(normalizedUser));
            localStorage.setItem('token', token);

        } catch (error) {
            console.error("Login failed", error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (name: string, role: string) => {
        setIsLoading(true);
        console.log(`[Auth] Registering ${name} as ${role} to ${api.defaults.baseURL}`);
        try {
            const response = await api.post(API_CONFIG.ROUTES.REGISTER_USER, { name, role });
            return response.data;
        } catch (error: any) {
            console.error("Registration failed:", error);
            console.error("Error Config:", error.config);
            if (error.response) {
                console.error("Error Response:", error.response.data);
                console.error("Error Status:", error.response.status);
            }
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
