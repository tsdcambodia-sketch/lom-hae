import axios from "axios";
import { MenuType } from "@/types/model";

export const API_BASE_URL = "http://localhost:8080/911_trpanglomhel/api/DriverController";
export const ASSETS_BASE_URL = "http://localhost:8080/911_trpanglomhel/assets/uploads/";

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes cache TTL for static/semi-static data
const TABLES_TTL_MS = 15 * 1000; // 15 seconds cache TTL for tables status

let settingsCache: { data: any; timestamp: number } | null = null;
let settingsPromise: Promise<any> | null = null;

let eOrderConfigCache: { data: any; timestamp: number } | null = null;
let eOrderConfigPromise: Promise<any> | null = null;

let tablesCache: { data: any[]; timestamp: number } | null = null;
let tablesPromise: Promise<any[]> | null = null;

let productsCache: { data: MenuType; timestamp: number } | null = null;
let productsPromise: Promise<MenuType> | null = null;

function getSessionCache<T>(key: string, ttl: number): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.timestamp < ttl) {
      return parsed.data as T;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function setSessionCache<T>(key: string, data: T): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now() }));
  } catch {
    // ignore storage errors
  }
}

export async function getSettings(forceRefresh = false): Promise<any> {
  const now = Date.now();
  if (!forceRefresh && settingsCache && now - settingsCache.timestamp < CACHE_TTL_MS) {
    return settingsCache.data;
  }
  if (!forceRefresh) {
    const cached = getSessionCache<any>("emenu_settings", CACHE_TTL_MS);
    if (cached) {
      settingsCache = { data: cached, timestamp: now };
      return cached;
    }
  }
  if (settingsPromise) return settingsPromise;

  settingsPromise = axios
    .get(`${API_BASE_URL}/setting`, { timeout: 8000 })
    .then((res) => {
      const data = res.data;
      settingsCache = { data, timestamp: Date.now() };
      setSessionCache("emenu_settings", data);
      return data;
    })
    .finally(() => {
      settingsPromise = null;
    });

  return settingsPromise;
}

export async function getEOrderConfig(forceRefresh = false): Promise<any> {
  const now = Date.now();
  if (!forceRefresh && eOrderConfigCache && now - eOrderConfigCache.timestamp < CACHE_TTL_MS) {
    return eOrderConfigCache.data;
  }
  if (!forceRefresh) {
    const cached = getSessionCache<any>("emenu_eorder_config", CACHE_TTL_MS);
    if (cached) {
      eOrderConfigCache = { data: cached, timestamp: now };
      return cached;
    }
  }
  if (eOrderConfigPromise) return eOrderConfigPromise;

  eOrderConfigPromise = axios
    .get(`${API_BASE_URL}/e_orderConfig`, { timeout: 8000 })
    .then((res) => {
      const data = res.data;
      eOrderConfigCache = { data, timestamp: Date.now() };
      setSessionCache("emenu_eorder_config", data);
      return data;
    })
    .finally(() => {
      eOrderConfigPromise = null;
    });

  return eOrderConfigPromise;
}

export async function getTables(forceRefresh = false): Promise<any[]> {
  const now = Date.now();
  if (!forceRefresh && tablesCache && now - tablesCache.timestamp < TABLES_TTL_MS) {
    return tablesCache.data;
  }
  if (!forceRefresh) {
    const cached = getSessionCache<any[]>("emenu_tables", TABLES_TTL_MS);
    if (cached) {
      tablesCache = { data: cached, timestamp: now };
      return cached;
    }
  }
  if (tablesPromise) return tablesPromise;

  tablesPromise = axios
    .get(`${API_BASE_URL}/tables`, { timeout: 8000 })
    .then((res) => {
      const data = Array.isArray(res.data) ? res.data : [];
      tablesCache = { data, timestamp: Date.now() };
      setSessionCache("emenu_tables", data);
      return data;
    })
    .finally(() => {
      tablesPromise = null;
    });

  return tablesPromise;
}

export function getCachedTableName(tableId: string): string | null {
  if (tablesCache?.data) {
    const found = tablesCache.data.find((t: any) => String(t.id) === String(tableId));
    if (found) return found.name;
  }
  const sessionTables = getSessionCache<any[]>("emenu_tables", CACHE_TTL_MS);
  if (sessionTables) {
    const found = sessionTables.find((t: any) => String(t.id) === String(tableId));
    if (found) return found.name;
  }
  return null;
}

export async function getProducts(forceRefresh = false): Promise<MenuType> {
  const now = Date.now();
  if (!forceRefresh && productsCache && now - productsCache.timestamp < CACHE_TTL_MS) {
    return productsCache.data;
  }
  if (!forceRefresh) {
    const cached = getSessionCache<MenuType>("emenu_products", CACHE_TTL_MS);
    if (cached && Array.isArray(cached) && cached.length > 0) {
      productsCache = { data: cached, timestamp: now };
      return cached;
    }
  }
  if (productsPromise) return productsPromise;

  productsPromise = axios
    .get(`${API_BASE_URL}/GetAllProductWithCat`, { timeout: 10000 })
    .then((res) => {
      const data: MenuType = Array.isArray(res.data) ? res.data : [];
      if (data.length > 0) {
        productsCache = { data, timestamp: Date.now() };
        setSessionCache("emenu_products", data);
      }
      return data;
    })
    .finally(() => {
      productsPromise = null;
    });

  return productsPromise;
}

export function prefetchMenuData(): void {
  // Warm up products, settings, and e_orderConfig in the background
  getProducts().catch(() => { });
  getSettings().catch(() => { });
  getEOrderConfig().catch(() => { });
}

