import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "../api/axios";
import { jwtDecode } from "jwt-decode";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [role, setRole] = useState(null);
  const [user, setUser] = useState(null); // { id, name, email, role }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const [token, userStr] = await Promise.all([
        AsyncStorage.getItem("token"),
        AsyncStorage.getItem("user"),
      ]);

      if (token) {
        const decoded = jwtDecode(token);
        setRole(decoded.role);
      }
      if (userStr) {
        setUser(JSON.parse(userStr));
      }
    } catch (err) {
      console.log("loadUser error:", err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await axios.post("/auth/login", { email, password });
    const { token, user: userData } = res.data;

    await AsyncStorage.setItem("token", token);
    await AsyncStorage.setItem("user", JSON.stringify(userData));

    const decoded = jwtDecode(token);
    setRole(decoded.role);
    setUser(userData);
  };

  const logout = async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user");
    setRole(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ role, user, login, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};