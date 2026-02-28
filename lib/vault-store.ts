import { create } from "zustand"

type VaultState = {
  derivedKey: CryptoKey | null
  isLocked: boolean
  lastActivityAt: number
  autoLockMinutes: number
  setDerivedKey: (key: CryptoKey) => void
  lockVault: () => void
  touchActivity: () => void
  setAutoLockMinutes: (minutes: number) => void
}

export const useVaultStore = create<VaultState>((set) => ({
  derivedKey: null,
  isLocked: true,
  lastActivityAt: Date.now(),
  autoLockMinutes: 15,
  setDerivedKey: (key) =>
    set({
      derivedKey: key,
      isLocked: false,
      lastActivityAt: Date.now(),
    }),
  lockVault: () =>
    set({
      derivedKey: null,
      isLocked: true,
      lastActivityAt: Date.now(),
    }),
  touchActivity: () => set({ lastActivityAt: Date.now() }),
  setAutoLockMinutes: (minutes) =>
    set({ autoLockMinutes: Math.min(120, Math.max(1, Math.floor(minutes))) }),
}))
