import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // 96 bits standard for GCM
const AUTH_TAG_LENGTH = 16; // 128 bits
const ENCRYPTION_SECRET =
  process.env.ENCRYPTION_SECRET ||
  process.env.JWT_SECRET ||
  "shortlist-aes-256-gcm-master-encryption-key-2026";

// Derive 32-byte (256-bit) key from secret
const KEY = crypto.createHash("sha256").update(ENCRYPTION_SECRET).digest();

/**
 * Encrypts sensitive text at rest using AES-256-GCM
 * Output format: enc:v1:<iv_hex>:<auth_tag_hex>:<ciphertext_hex>
 */
export function encrypt(text: string): string {
  if (!text || typeof text !== "string") return text;

  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);

    let ciphertext = cipher.update(text, "utf8", "hex");
    ciphertext += cipher.final("hex");

    const authTag = cipher.getAuthTag().toString("hex");

    return `enc:v1:${iv.toString("hex")}:${authTag}:${ciphertext}`;
  } catch (err) {
    console.error("[Encryption] Failed to encrypt data:", err);
    return text;
  }
}

/**
 * Decrypts AES-256-GCM encrypted text
 * Safely handles unencrypted text for backward compatibility
 */
export function decrypt(encryptedText: string): string {
  if (!encryptedText || typeof encryptedText !== "string") return encryptedText;

  if (!isEncrypted(encryptedText)) {
    return encryptedText;
  }

  try {
    const parts = encryptedText.split(":");
    if (parts.length !== 5 || parts[0] !== "enc" || parts[1] !== "v1") {
      return encryptedText;
    }

    const iv = Buffer.from(parts[2], "hex");
    const authTag = Buffer.from(parts[3], "hex");
    const ciphertextHex = parts[4];

    const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(ciphertextHex, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (err) {
    console.error("[Encryption] Failed to decrypt data:", err);
    return encryptedText;
  }
}

/**
 * Checks if a string has the encrypted format
 */
export function isEncrypted(text: string): boolean {
  if (!text || typeof text !== "string") return false;
  return text.startsWith("enc:v1:") && text.split(":").length === 5;
}
