import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AestheticId, BundleTierId } from '../../shared/catalog';
import { apiFetch } from '../lib/api';

export interface CustomerOrderSummary {
  public_reference: string;
  aesthetic: AestheticId;
  tier: BundleTierId;
  price_cents: number;
  payment_status: string;
  fulfillment_status: string;
  created_at: string;
  questionnaire_status: string;
}

export interface CustomerProfile {
  id: string;
  email: string;
  displayName: string | null;
  marketingConsent: boolean;
  marketingConsentAt: string | null;
  createdAt: string;
}

interface AuthContextValue {
  loading: boolean;
  authenticated: boolean;
  customer: CustomerProfile | null;
  orders: CustomerOrderSummary[];
  paidAesthetics: AestheticId[];
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [orders, setOrders] = useState<CustomerOrderSummary[]>([]);
  const [paidAesthetics, setPaidAesthetics] = useState<AestheticId[]>([]);

  const refreshSession = useCallback(async () => {
    try {
      const data = await apiFetch<{
        authenticated: boolean;
        customer: CustomerProfile | null;
        orders: CustomerOrderSummary[];
        paidAesthetics: AestheticId[];
      }>('/api/customer/me');
      setAuthenticated(data.authenticated);
      setCustomer(data.customer);
      setOrders(data.orders || []);
      setPaidAesthetics(data.paidAesthetics || []);
    } catch {
      setAuthenticated(false);
      setCustomer(null);
      setOrders([]);
      setPaidAesthetics([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const logout = useCallback(async () => {
    await apiFetch('/api/customer/logout', { method: 'POST' });
    await refreshSession();
  }, [refreshSession]);

  return (
    <AuthContext.Provider
      value={{
        loading,
        authenticated,
        customer,
        orders,
        paidAesthetics,
        refreshSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
