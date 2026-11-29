import sharp from 'sharp';
import { randomUUID } from 'crypto';
import { NextResponse } from 'next/server';
import { getSession } from '../../../lib/auth';
import { supabaseAdmin, hasSupabaseEnv } from '../../../lib/supabase';

/**
 * Admin-only image upload → Supabase Storage bucket `media`.
 * Returns a public URL that can be pasted into any image field.
 */
const MAX_BYTES = 6 * 1024 * 1024; // 6 MB
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'application/pdf'];

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Not authorised.' }, { status: 401 });

  if (!hasSupabaseEnv()) {
    return NextResponse.json({ error: 'Storage is not configured.' }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid upload.' }, { status: 400 });
  }

  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file received.' }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json({ error: `Unsupported type: ${file.type}` }, { status: 415 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'File is larger than 6 MB.' }, { status: 413 });
  }


  try {
    const sb = supabaseAdmin();
    const buffer = Buffer.from(await file.arrayBuffer());
    let ext: string;
    let dimensions = {};
    if (file.type === 'application/pdf') {
      if (buffer.subarray(0, 5).toString() !== '%PDF-' || !buffer.subarray(-2048).includes(Buffer.from('%%EOF'))) {
        return NextResponse.json({ error: 'This is not a valid PDF file.' }, { status: 415 });
      }
      ext = 'pdf';
    } else {
      try {
        const meta = await sharp(buffer, { limitInputPixels: 40000000 }).metadata();
        const mime: Record<string, string> = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', heif: 'image/avif' };
        if (!meta.format || mime[meta.format] !== file.type || !meta.width || !meta.height || meta.width > 12000 || meta.height > 12000) throw new Error('Invalid image');
        ext = meta.format === 'heif' ? 'avif' : meta.format;
        dimensions = { width: meta.width, height: meta.height };
      } catch {
        return NextResponse.json({ error: 'Invalid image, MIME mismatch, or image exceeds 40 megapixels / 12000px per side. Use JPEG, PNG, WebP, GIF or AVIF.' }, { status: 415 });
      }
    }
    const path = `${new Date().getFullYear()}/${randomUUID()}.${ext}`;
    const { error } = await sb.storage.from('media').upload(path, buffer, {
      contentType: file.type,
      cacheControl: '31536000',
      upsert: false,
    });
    if (error) throw error;

    const { data } = sb.storage.from('media').getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl, path, ...dimensions });
  } catch (err) {
    console.error('[upload]', err);
    return NextResponse.json(
      { error: 'Upload failed. Make sure the `media` bucket exists and is public.' },
      { status: 500 }
    );
  }
}
