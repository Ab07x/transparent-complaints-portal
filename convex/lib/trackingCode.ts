/**
 * Generate a secure 128-bit tracking code (32 hex characters)
 * Uses Web Crypto API compatible with Convex Edge Runtime
 */
export function generateTrackingCode(): string {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();
}

/**
 * Hash a tracking code for storage
 * Uses subtle crypto for SHA-256 to prevent enumeration attacks
 */
export async function hashTrackingCode(code: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(code);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Validate tracking code format
 */
export function isValidTrackingCode(code: string): boolean {
    return /^[A-F0-9]{32}$/i.test(code);
}
