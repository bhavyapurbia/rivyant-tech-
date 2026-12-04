import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, resolveAssetUrl } from '../services/api';
import { Service, SiteSettings } from '../types';
import { useTheme } from './ThemeContext';

interface SiteSettingsContextValue {
  settings: SiteSettings | null;
  services: Service[];
  loading: boolean;
  refreshSiteData: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue | undefined>(undefined);

export const SiteSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const { setTheme } = useTheme();

  const refreshSiteData = useCallback(async () => {
    try {
      const [setRes, svcRes] = await Promise.all([
        api.get('/public/settings'),
        api.get('/public/services'),
      ]);
      const loadedSettings: SiteSettings | null = setRes.data?.data?.settings || null;
      setSettings(loadedSettings);
      setServices(svcRes.data?.data?.services || []);

      // Apply DB default theme if the user has not explicitly persisted a preference yet
      if (loadedSettings?.defaultTheme && !localStorage.getItem('rivyant_theme')) {
        setTheme(loadedSettings.defaultTheme, false);
      }

      if (loadedSettings?.companyName) {
        const suffix = loadedSettings.tagline ? ` — ${loadedSettings.tagline}` : '';
        document.title = `${loadedSettings.companyName}${suffix}`;
      }

      const faviconHref = loadedSettings?.logoUrl
        ? resolveAssetUrl(loadedSettings.logoUrl)
        : '/rivyant-favicon.png';
      const iconEl = document.querySelector<HTMLLinkElement>("link[rel='icon']");
      if (iconEl) {
        iconEl.href = faviconHref;
      }
    } catch {
      // keep previous state if transient network error occurs
    } finally {
      setLoading(false);
    }
  }, [setTheme]);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteSettingsContext.Provider value={{ settings, services, loading, refreshSiteData }}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = (): SiteSettingsContextValue => {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) throw new Error('useSiteSettings must be used within SiteSettingsProvider');
  return ctx;
};
