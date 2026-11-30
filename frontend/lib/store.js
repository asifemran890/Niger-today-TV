"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { addMonths, daysBetween, todayISO } from "./dates";
import { apiRequest, normalizeCustomer } from "./api";

const KEY = "nt_data_v1";
const TOKEN_KEY = "nt_access_token";

const DEFAULT_USER = {
  name: "Alex Owner",
  email: "owner@email.com",
};

const DEFAULT_SETTINGS = { remind7: true, remind3: true, remind1: true };

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [user, setUser] = useState(DEFAULT_USER);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [session, setSession] = useState(false);
  const [accessToken, setAccessToken] = useState(null);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [customersError, setCustomersError] = useState("");

  // Load from localStorage (or seed on first run).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const data = JSON.parse(raw);
        setUser({
          name: data.user?.name || DEFAULT_USER.name,
          email: data.user?.email || DEFAULT_USER.email,
        });
        setSettings({ ...DEFAULT_SETTINGS, ...(data.settings || {}) });
      }
      const token = sessionStorage.getItem(TOKEN_KEY);
      setAccessToken(token);
      setSession(Boolean(token));
    } catch {
      setCustomers([]);
    }
    setReady(true);
  }, []);

  // Persist on change.
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ user, settings }));
    } catch {
      /* storage unavailable */
    }
  }, [ready, user, settings]);

  const login = useCallback(
    async (email, password) => {
      try {
        const response = await apiRequest("/api/v1/auth/login", {
          method: "POST",
          body: { email: email.trim(), password },
        });
        const attributes = response?.data?.attributes;
        const token = attributes?.tokens?.access?.token;
        const backendUser = attributes?.user;
        if (!token || !backendUser) {
          throw new Error("The login response did not include a user and access token.");
        }

        sessionStorage.setItem(TOKEN_KEY, token);
        setAccessToken(token);
        setUser({
          name:
            backendUser.fullName ||
            [backendUser.firstName, backendUser.lastName].filter(Boolean).join(" ") ||
            backendUser.email,
          email: backendUser.email,
        });
        setSession(true);
        return { ok: true };
      } catch (error) {
        return { ok: false, error: error.message || "Unable to log in." };
      }
    },
    []
  );

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setAccessToken(null);
    setSession(false);
  }, []);

  const refreshCustomers = useCallback(async () => {
    if (!accessToken) {
      setCustomers([]);
      setCustomersError("");
      return false;
    }

    setCustomersLoading(true);
    setCustomersError("");
    try {
      const response = await apiRequest("/api/v1/customer/all", {
        token: accessToken,
        cache: "no-store",
      });
      const records = response?.data?.attributes;
      if (!Array.isArray(records)) {
        throw new Error("The backend returned an unexpected customer list.");
      }
      setCustomers(records.map(normalizeCustomer));
      return true;
    } catch (error) {
      setCustomersError(error.message || "Unable to load customers.");
      if (error.status === 401) logout();
      return false;
    } finally {
      setCustomersLoading(false);
    }
  }, [accessToken, logout]);

  useEffect(() => {
    if (accessToken) {
      refreshCustomers();
    } else {
      setCustomers([]);
      setCustomersError("");
      setCustomersLoading(false);
    }
  }, [accessToken, refreshCustomers]);

  const addCustomer = useCallback(async (data) => {
    const response = await apiRequest("/api/v1/customer/create", {
      method: "POST",
      token: accessToken,
      body: {
        fullName: data.name.trim(),
        phone: data.phone.trim(),
        ...(data.email?.trim() ? { email: data.email.trim() } : {}),
        startDate: data.startDate,
        durationMonths: Number(data.durationMonths),
      },
    });
    await refreshCustomers();
    return normalizeCustomer(response?.data?.attributes);
  }, [accessToken, refreshCustomers]);

  const updateCustomer = useCallback(async (id, patch) => {
    const body = {};
    if (patch.name !== undefined) body.fullName = patch.name;
    if (patch.phone !== undefined) body.phone = patch.phone;
    if (patch.email !== undefined) body.email = patch.email;

    const response = await apiRequest(`/api/v1/customer/update/${encodeURIComponent(id)}`, {
      method: "PUT",
      token: accessToken,
      body,
    });
    await refreshCustomers();
    return response?.data?.attributes;
  }, [accessToken, refreshCustomers]);

  const renewCustomer = useCallback(async (id, months) => {
    const customer = customers.find((item) => item.id === id);
    if (!customer) throw new Error("Customer not found.");

    const today = todayISO();
    const from = daysBetween(today, customer.expiryDate) >= 0 ? customer.expiryDate : today;
    const expiryDate = addMonths(from, months);
    await apiRequest(`/api/v1/customer/update/${encodeURIComponent(id)}`, {
      method: "PUT",
      token: accessToken,
      body: { startDate: from, durationMonths: months, expiresAt: expiryDate },
    });
    await refreshCustomers();
    return { ...customer, startDate: from, durationMonths: months, expiryDate };
  }, [accessToken, customers, refreshCustomers]);

  const deleteCustomer = useCallback(async (id) => {
    await apiRequest(`/api/v1/customer/delete/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token: accessToken,
    });
    await refreshCustomers();
  }, [accessToken, refreshCustomers]);

  const sendCustomerReminderEmail = useCallback(async (id, subject, message) => {
    await apiRequest(`/api/v1/customer/send-reminder-email/${encodeURIComponent(id)}`, {
      method: "POST",
      token: accessToken,
      body: { subject, message },
    });
  }, [accessToken]);

  const updateUser = useCallback((patch) => setUser((u) => ({ ...u, ...patch })), []);

  const changePassword = useCallback(
    async (current, next) => {
      try {
        await apiRequest("/api/v1/auth/change-password", {
          method: "POST",
          token: accessToken,
          body: { oldPassword: current, newPassword: next },
        });
        return { ok: true };
      } catch (error) {
        return { ok: false, error: error.message || "Unable to update password." };
      }
    },
    [accessToken]
  );

  const updateSettings = useCallback((patch) => setSettings((s) => ({ ...s, ...patch })), []);

  const value = useMemo(
    () => ({
      ready,
      session,
      accessToken,
      customers,
      customersLoading,
      customersError,
      user,
      settings,
      login,
      logout,
      addCustomer,
      updateCustomer,
      renewCustomer,
      deleteCustomer,
      sendCustomerReminderEmail,
      refreshCustomers,
      updateUser,
      changePassword,
      updateSettings,
    }),
    [
      ready, session, accessToken, customers, customersLoading, customersError,
      user, settings, login, logout, addCustomer,
      updateCustomer, renewCustomer, deleteCustomer, sendCustomerReminderEmail, updateUser, changePassword,
      refreshCustomers, updateSettings,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
