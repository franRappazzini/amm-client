import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// User preferences management
export interface UserPreferences {
  slippage: number;
  favoriteTokens: string[];
}

const DEFAULT_PREFERENCES: UserPreferences = {
  slippage: 0.5, // 0.5%
  favoriteTokens: [],
};

export function getUserPreferences(walletAddress: string): UserPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;

  try {
    const key = `amm_prefs_${walletAddress}`;
    const stored = localStorage.getItem(key);
    if (!stored) return DEFAULT_PREFERENCES;

    const parsed = JSON.parse(stored);
    return { ...DEFAULT_PREFERENCES, ...parsed };
  } catch (error) {
    console.error("Error loading user preferences:", error);
    return DEFAULT_PREFERENCES;
  }
}

export function saveUserPreferences(
  walletAddress: string,
  preferences: Partial<UserPreferences>,
): void {
  if (typeof window === "undefined") return;

  try {
    const key = `amm_prefs_${walletAddress}`;
    const current = getUserPreferences(walletAddress);
    const updated = { ...current, ...preferences };
    localStorage.setItem(key, JSON.stringify(updated));
  } catch (error) {
    console.error("Error saving user preferences:", error);
  }
}

// Number formatting
export function formatCompactNumber(num: number | bigint): string {
  const value = typeof num === "bigint" ? Number(num) : num;

  if (value > 1_000_000) {
    return new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(value);
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value);
}

// Solana Explorer links
export function getSolanaExplorerUrl(
  signature: string,
  cluster: "devnet" | "mainnet-beta" | "testnet" = "devnet",
): string {
  return `https://explorer.solana.com/tx/${signature}?cluster=${cluster}`;
}
