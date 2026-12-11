import { NextRequest, NextResponse } from 'next/server';
import { readLocalMedia } from '@/lib/storage';

/**
 * Public media serve route for the LOCAL storage driver.
 * S3-stored media is served directly from the bucket/CDN instead.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: { filename: string } }
) {
  const media = await readLocalMedia(params.filename);
  if (!media) {
    return new NextResponse('Not found', { status: 404 });
  }
  return new NextResponse(new Uint8Array(media.body), {
    headers: {
      'Content-Type': media.mimeType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
