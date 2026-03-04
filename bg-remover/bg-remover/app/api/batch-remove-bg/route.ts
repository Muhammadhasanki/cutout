// app/api/batch-remove-bg/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { remove_background } from '@/lib/removeBg';
import { checkRateLimit, incrementUsage } from '@/lib/rateLimiter';
import { validateImageBase64, sanitizeOptions, getClientIp } from '@/lib/validate';

export const runtime = 'nodejs';
export const maxDuration = 120;

const MAX_BATCH_SIZE = 5;

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rateCheck = await checkRateLimit(ip, true);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded for batch requests.' },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const { images, options = {} } = body as {
    images: string[];
    options?: Record<string, unknown>;
  };

  if (!Array.isArray(images) || images.length === 0) {
    return NextResponse.json(
      { success: false, error: 'images must be a non-empty array' },
      { status: 400 }
    );
  }

  if (images.length > MAX_BATCH_SIZE) {
    return NextResponse.json(
      { success: false, error: `Maximum batch size is ${MAX_BATCH_SIZE} images` },
      { status: 400 }
    );
  }

  // Validate all images
  for (let i = 0; i < images.length; i++) {
    const v = validateImageBase64(images[i]);
    if (!v.valid) {
      return NextResponse.json(
        { success: false, error: `Image ${i + 1}: ${v.error}` },
        { status: 400 }
      );
    }
  }

  const sanitized = sanitizeOptions(options as Record<string, unknown>);

  // Process in parallel
  const results = await Promise.allSettled(
    images.map((img) => remove_background(img, sanitized))
  );

  const processed = results.map((r, i) => {
    if (r.status === 'fulfilled') {
      incrementUsage();
      return { index: i, ...r.value };
    }
    return {
      index: i,
      success: false,
      error: r.reason?.message || 'Processing failed',
      processed_image_base64: '',
      file_size: 0,
      processing_time_ms: 0,
    };
  });

  return NextResponse.json({
    success: true,
    results: processed,
    total: images.length,
    successful: processed.filter((r) => r.success).length,
  });
}
