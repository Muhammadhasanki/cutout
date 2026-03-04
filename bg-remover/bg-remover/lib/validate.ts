// lib/validate.ts

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateImageBase64(base64: string): ValidationResult {
  if (!base64 || typeof base64 !== 'string') {
    return { valid: false, error: 'No image data provided' };
  }

  // Check for data URL prefix and extract mime type
  const dataUrlMatch = base64.match(/^data:(image\/[a-z]+);base64,/);
  if (dataUrlMatch) {
    const mimeType = dataUrlMatch[1];
    if (!ALLOWED_TYPES.includes(mimeType)) {
      return {
        valid: false,
        error: `Unsupported format: ${mimeType}. Use JPG, PNG, or WEBP.`,
      };
    }
  }

  // Strip prefix and validate base64 characters
  const rawBase64 = base64.replace(/^data:image\/[a-z]+;base64,/, '');
  const base64Regex = /^[A-Za-z0-9+/]+=*$/;
  if (!base64Regex.test(rawBase64)) {
    return { valid: false, error: 'Invalid base64 encoding' };
  }

  // Estimate decoded size
  const estimatedSize = (rawBase64.length * 3) / 4;
  if (estimatedSize > MAX_SIZE_BYTES) {
    return {
      valid: false,
      error: `File too large. Maximum size is 10MB.`,
    };
  }

  // Check minimum size (1KB)
  if (estimatedSize < 1024) {
    return { valid: false, error: 'File too small or corrupted.' };
  }

  return { valid: true };
}

export function validateHexColor(color: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(color);
}

export function sanitizeOptions(options: Record<string, unknown>) {
  return {
    edge_smoothing:
      typeof options.edge_smoothing === 'number'
        ? Math.max(0, Math.min(10, options.edge_smoothing))
        : 5,
    add_shadow: options.add_shadow === true,
    background_color:
      typeof options.background_color === 'string' &&
      validateHexColor(options.background_color)
        ? options.background_color
        : null,
    background_image_base64:
      typeof options.background_image_base64 === 'string' &&
      options.background_image_base64.length < 5 * 1024 * 1024
        ? options.background_image_base64
        : null,
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const real = request.headers.get('x-real-ip');
  if (real) return real;
  return '127.0.0.1';
}
