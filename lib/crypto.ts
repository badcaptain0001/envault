"use client"

const IV_LENGTH = 12

function decodeBase64(value: string): Uint8Array {
  const binary = atob(value)
  const bytes: number[] = []
  for (let index = 0; index < binary.length; index += 1) {
    bytes.push(binary.charCodeAt(index))
  }
  return Uint8Array.from(bytes)
}

function encodeBase64(bytes: Uint8Array): string {
  let binary = ""
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  return btoa(binary)
}

export async function deriveKey(masterPassword: string, userId: string) {
  const { argon2id } = await import("hash-wasm")

  const hashBytes = await argon2id({
    password: masterPassword,
    salt: userId,
    iterations: 3,
    memorySize: 2 ** 16,
    hashLength: 32,
    parallelism: 1,
    outputType: "binary",
  })
  const keyMaterial = new Uint8Array(hashBytes.length)
  keyMaterial.set(hashBytes)

  return crypto.subtle.importKey(
    "raw",
    keyMaterial.buffer,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  )
}

export async function encryptValue(value: string, key: CryptoKey) {
  const iv = Uint8Array.from(crypto.getRandomValues(new Uint8Array(IV_LENGTH)))
  const encoded = new TextEncoder().encode(value)

  const cipherBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded
  )

  return `${encodeBase64(iv)}:${encodeBase64(new Uint8Array(cipherBuffer))}`
}

export async function decryptValue(payload: string, key: CryptoKey) {
  const [ivPart, cipherPart] = payload.split(":")

  if (!ivPart || !cipherPart) {
    throw new Error("Invalid encrypted value format")
  }

  const iv = decodeBase64(ivPart)
  const encryptedBytes = Uint8Array.from(decodeBase64(cipherPart))

  const plainBuffer = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: Uint8Array.from(iv) },
    key,
    encryptedBytes
  )

  return new TextDecoder().decode(plainBuffer)
}

export async function generateSessionKey() {
  return crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
    "encrypt",
    "decrypt",
  ])
}
