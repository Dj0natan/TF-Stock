import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Tenant } from '../types';
import { supabase } from '../lib/supabase';

interface ThemeContextType {
  tenant: Tenant | null;
  setTenant: (tenant: Tenant) => void;
  setTenantBySlug: (slug: string) => Promise<boolean>;
  resetTheme: () => void;
  updateTheme: (tenantData: Partial<Tenant>) => Promise<void>;
}

const defaultTenant: Tenant = {
  id: 'default',
  name: 'TF Stock',
  slug: 'default',
  primary_color: '#3b82f6', // blue-500
  secondary_color: '#1d4ed8', // blue-700
  background_color: '#F8F9FC',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tenant, setTenantState] = useState<Tenant | null>(null);

  const applyTheme = (t: Tenant) => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', t.primary_color);
    root.style.setProperty('--color-secondary', t.secondary_color);
    root.style.setProperty('--color-bg', t.background_color);
    
    // Update document title if needed
    document.title = `${t.name} - Controle de Estoque`;
  };

  const setTenant = (t: Tenant) => {
    setTenantState(t);
    applyTheme(t);
  };

  const setTenantBySlug = async (slug: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('tenants')
        .select('*')
        .eq('slug', slug)
        .single();

      if (data && !error) {
        setTenant(data as Tenant);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error fetching tenant:', error);
      return false;
    }
  };

  const resetTheme = () => {
    setTenantState(null);
    applyTheme(defaultTenant);
  };

  const updateTheme = async (tenantData: Partial<Tenant>) => {
    // If no tenant is loaded, we can't update it
    if (!tenant) {
      console.warn('Cannot update theme: no tenant loaded');
      return;
    }
    
    const updatedTenant = { ...tenant, ...tenantData };
    const { error } = await supabase
      .from('tenants')
      .update(tenantData)
      .eq('id', tenant.id);

    if (!error) {
      setTenant(updatedTenant);
    } else {
      console.error('Error updating tenant theme:', error);
    }
  };

  // Set default theme on mount
  useEffect(() => {
    if (!tenant) {
      applyTheme(defaultTenant);
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ tenant, setTenant, setTenantBySlug, resetTheme, updateTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
