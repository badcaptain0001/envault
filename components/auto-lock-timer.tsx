"use client"

import { useEffect } from "react"

import { useVaultStore } from "@/lib/vault-store"

export function AutoLockTimer() {
  const isLocked = useVaultStore((state) => state.isLocked)
  const autoLockMinutes = useVaultStore((state) => state.autoLockMinutes)
  const lastActivityAt = useVaultStore((state) => state.lastActivityAt)
  const touchActivity = useVaultStore((state) => state.touchActivity)
  const lockVault = useVaultStore((state) => state.lockVault)

  useEffect(() => {
    const events = ["mousemove", "keydown", "click", "touchstart"]

    const handleActivity = () => {
      if (!isLocked) {
        touchActivity()
      }
    }

    events.forEach((eventName) =>
      window.addEventListener(eventName, handleActivity, { passive: true })
    )

    return () => {
      events.forEach((eventName) =>
        window.removeEventListener(eventName, handleActivity)
      )
    }
  }, [isLocked, touchActivity])

  useEffect(() => {
    const onBeforeUnload = () => lockVault()
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [lockVault])

  useEffect(() => {
    const interval = setInterval(() => {
      if (isLocked) {
        return
      }

      const idleMs = Date.now() - lastActivityAt
      if (idleMs > autoLockMinutes * 60 * 1000) {
        lockVault()
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [autoLockMinutes, isLocked, lastActivityAt, lockVault])

  return null
}
