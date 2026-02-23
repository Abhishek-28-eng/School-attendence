import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "../api/axios";
import { jwtDecode } from "jwt-decode";   // ✅ FIXED

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [role, setRole] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const token = await AsyncStorage.getItem("token");

    if (token) {
      const decoded = jwtDecode(token);   // ✅ no .default
      setRole(decoded.role);
    }
  };

  const login = async (email, password) => {
    const res = await axios.post("/auth/login", { email, password });
    const token = res.data.token;

    await AsyncStorage.setItem("token", token);

    const decoded = jwtDecode(token);     // ✅ no .default
    setRole(decoded.role);
  };

  const logout = async () => {
    await AsyncStorage.removeItem("token"); // better than clear()
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};