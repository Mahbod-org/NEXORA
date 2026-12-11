import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { envInt } from '@/lib/utils';

export type StorageDriver = 'local' | 's3';
export type StoredMedia = { filename: string; path: string; mimeType: string; size: number };

/** Allow-list: image MIME types mapped to their valid extensions. */
const EXT_BY_MIME: Record<string, string[]> = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
  'image/gif': ['gif'],
  'image/avif': ['avif'],
};

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UploadError';
  }
}

export function storageDriver(): StorageDriver {
  return process.env.STORAGE_DRIVER === 's3' ? 's3' : 'local';
}

export function maxUploadBytes(): number {
  return envInt('MAX_UPLOAD_MB', 8) * 1024 * 1024;
}

/** Read magic bytes and return the detected image MIME type (or null). */
export function sniffImageMime(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  )
    return 'image/png';
  if (buffer.subarray(0, 4).toString('ascii') === 'GIF8') return 'image/gif';
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  )
    return 'image/webp';
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') return 'image/avif';
  return null;
}

/** Validate an uploaded file (size, allow-listed type, extension consistency). */
export function assertValidUpload(file: File): { mimeType: string; ext: string } {
  if (file.size <= 0) throw new UploadError('The file is empty.');
  if (file.size > maxUploadBytes()) {
    throw new UploadError(`The file exceeds the maximum allowed size of ${envInt('MAX_UPLOAD_MB', 8)} MB.`);
  }
  const mime = (file.type || '').toLowerCase();
  const allowed = EXT_BY_MIME[mime];
  if (!allowed) {
    throw new UploadError('Only JPEG, PNG, WebP, GIF and AVIF images are allowed.');
  }
  const nameExt = (file.name.split('.').pop() ?? '').toLowerCase();
  if (!allowed.includes(nameExt)) {
    throw new UploadError('The file extension does not match its content type.');
  }
  return { mimeType: mime, ext: nameExt };
}

function localDir(): string {
  return path.resolve(process.env.STORAGE_LOCAL_DIR ?? './storage/uploads');
}

async function getS3() {
  const { S3Client } = await import('@aws-sdk/client-s3');
  const endpoint = process.env.S3_ENDPOINT;
  const client = new S3Client({
    region: process.env.S3_REGION || 'us-east-1',
    ...(endpoint
      ? {
          endpoint,
          forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== 'false',
        }
      : {}),
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
    },
  });
  const bucket = process.env.S3_BUCKET ?? '';
  if (!bucket) throw new UploadError('S3 bucket is not configured.');
  return { client, bucket };
}

/**
 * Validate and persist an uploaded image.
 * Local driver: written to STORAGE_LOCAL_DIR.
 * S3 driver:  put via @aws-sdk/client-s3 (S3-compatible services supported).
 */
export async function saveUpload(file: File): Promise<StoredMedia> {
  const { mimeType } = assertValidUpload(file);
  const buffer = Buffer.from(await file.arrayBuffer());

  const sniffed = sniffImageMime(buffer);
  if (!sniffed || sniffed !== mimeType) {
    throw new UploadError('The file content does not match its declared type.');
  }

  const ext = EXT_BY_MIME[mimeType][0];
  const filename = `${Date.now().toString(36)}${crypto.randomBytes(8).toString('hex')}.${ext}`;

  if (storageDriver() === 'local') {
    const dir = localDir();
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, filename), buffer);
    return { filename, path: filename, mimeType, size: buffer.length };
  }

  const key = `uploads/${filename}`;
  const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3');
  const { client, bucket } = await getS3();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );
  return { filename, path: key, mimeType, size: buffer.length };
}

/** Remove the physical file behind a media record. Never throws. */
export async function deleteStoredFile(storage: string, mediaPath: string): Promise<void> {
  try {
    if (storage === 's3') {
      const { S3Client, DeleteObjectCommand } = await import('@aws-sdk/client-s3');
      const { client, bucket } = await getS3();
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: mediaPath }));
    } else {
      await fs.unlink(path.join(localDir(), path.basename(mediaPath)));
    }
  } catch {
    // best effort - the DB record is the source of truth
  }
}

/** Public URL for a stored media file. */
export function mediaSrc(media: {
  storage: string;
  path: string;
  filename: string;
}): string {
  if (media.storage === 's3') {
    const base =
      process.env.PUBLIC_STORAGE_BASE_URL ||
      `${process.env.S3_ENDPOINT ?? ''}/${process.env.S3_BUCKET ?? ''}`;
    return `${base.replace(/\/+$/, '')}/${media.path.replace(/^\/+/, '')}`;
  }
  const base = (process.env.PUBLIC_STORAGE_BASE_URL ?? '/api/media').replace(/\/+$/, '');
  return `${base}/f/${media.filename}`;
}

/**
 * Read a locally stored media file for the public serve route.
 * Guards against path traversal: the filename must be a plain, previously
 * generated name (no directories, no special characters).
 */
export async function readLocalMedia(
  filename: string
): Promise<{ body: Buffer; mimeType: string } | null> {
  if (!/^[a-zA-Z0-9._-]+$/.test(filename) || filename.includes('..')) return null;
  const dir = localDir();
  const target = path.join(dir, filename);
  if (!target.startsWith(dir)) return null;
  try {
    const body = await fs.readFile(target);
    const ext = (filename.split('.').pop() ?? '').toLowerCase();
    const mime =
      Object.entries(EXT_BY_MIME).find(([, exts]) => exts.includes(ext))?.[0] ??
      'application/octet-stream';
    return { body, mimeType: mime };
  } catch {
    return null;
  }
}
