import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { ChainUser } from '../api/types';

interface UserContextType {
    user: ChainUser | null;
    login: (user: ChainUser) => void;
    logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<ChainUser | null>(() => {
        const saved = localStorage.getItem('supplychain_user');
        return saved ? JSON.parse(saved) : null;
    });

    const login = (userData: ChainUser) => {
        setUser(userData);
        localStorage.setItem('supplychain_user', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('supplychain_user');
    };

    return (
        <UserContext.Provider value={{ user, login, logout }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
}
