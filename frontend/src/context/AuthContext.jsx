import { createContext, useContext, useState } from "react";

import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    // REGISTER
    const register = async (userData) => {
        const response = await API.post("/auth/register", userData);
        return response.data;
    };

    // LOGIN
    const login = async (userData) => {
        const response = await API.post("/auth/login", userData);

        const { token, user } = response.data;

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        setUser(user);

        return response.data;
    };

    // LOGOUT
    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, register, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

// CUSTOM HOOK
export const useAuth = () => {
    return useContext(AuthContext);
};