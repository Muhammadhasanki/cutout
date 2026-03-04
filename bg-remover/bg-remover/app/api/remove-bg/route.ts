// app/api/remove-bg/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { remove_background } from '@/lib/removeBg';
import { checkRateLimit, incrementUsage } from '@/lib/rateLimiter';
import { validateImageBase64, sanitizeOptions, getClientIp } from '@/lib/validate';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  // Rate limiting
  const ip = getClientIp(request);
  const rateCheck = await checkRateLimit(ip);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: 'Rate limit exceeded. Please wait before making another request.',
        retry_after_ms: rateCheck.msBeforeNext,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.ceil((rateCheck.msBeforeNext || 60000) / 1000)),
        },
      }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid JSON body' },
      { status: 400 }
    );
  }

  const { image_base64, options = {} } = body as {
    image_base64: string;
    options?: Record<string, unknown>;
  };

  // Validate input
  const validation = validateImageBase64(image_base64);
  if (!validation.valid) {
    return NextResponse.json(
      { success: false, error: validation.error },
      { status: 400 }
    );
  }

  // Sanitize options
  const sanitized = sanitizeOptions(options as Record<string, unknown>);

  // Call the structured function
  const result = await remove_background(image_base64, sanitized);

  if (!result.success) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: 500 }
    );
  }

  // Track usage
  const usageCount = incrementUsage();

  return NextResponse.json({
    success: true,
    processed_image_base64: result.processed_image_base64,
    file_size: result.file_size,
    processing_time_ms: result.processing_time_ms,
    usage_count: usageCount,
  });
}

export async function GET() {
  return NextResponse.json({
    service: 'Background Remover API',
    version: '1.0.0',
    endpoints: {
      'POST /api/remove-bg': {
        description: 'Remove background from an image',
        body: {
          image_base64: 'string (required) - base64 encoded image',
          options: {
            edge_smoothing: 'number 0-10 (optional)',
            add_shadow: 'boolean (optional)',
            background_color: 'string hex #RRGGBB (optional)',
            background_image_base64: 'string base64 (optional)',
          },
        },
        returns: {
          success: 'boolean',
          processed_image_base64: 'string - base64 PNG with transparency',
          file_size: 'number - bytes',
          processing_time_ms: 'number - milliseconds',
        },
      },
    },
  });
}
