import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth/session';
import { canUploadMedia } from '@/lib/auth/rbac';
import { saveUpload, UploadError, mediaSrc } from '@/lib/storage';
import { logActivity } from '@/lib/activity';

/**
 * Admin media API:
 *   GET  /api/admin/media        - list the media library
 *   POST /api/admin/media        - upload an image (multipart/form-data, field "file")
 * Requires an authenticated ADMIN or EDITOR session.
 */
export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const items = await prisma.media.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: { uploadedBy: { select: { name: true } } },
  });

  return NextResponse.json({
    items: items.map((item) => ({
      id: item.id,
      filename: item.filename,
      originalName: item.originalName,
      url: mediaSrc(item),
      mimeType: item.mimeType,
      size: item.size,
      alt: item.alt,
      createdAt: item.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!canUploadMedia(user.role.name)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Missing "file" field' }, { status: 400 });
    }
    const alt = typeof form.get('alt') === 'string' ? (form.get('alt') as string).slice(0, 300) : null;

    const stored = await saveUpload(file);
    const record = await prisma.media.create({
      data: {
        filename: stored.filename,
        originalName: file.name.slice(0, 255),
        path: stored.path,
        mimeType: stored.mimeType,
        size: stored.size,
        alt,
        storage: stored.path === stored.filename ? 'local' : 's3',
        uploadedById: user.id,
      },
    });

    await logActivity(user.id, 'media.upload', {
      entityType: 'Media',
      entityId: record.id,
      metadata: { filename: stored.filename, size: stored.size },
    });

    return NextResponse.json({
      id: record.id,
      filename: record.filename,
      url: mediaSrc(record),
    });
  } catch (error) {
    if (error instanceof UploadError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('[media] upload failed', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
