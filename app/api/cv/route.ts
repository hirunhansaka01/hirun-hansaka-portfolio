import { getSettings } from '../../../lib/queries';

/** Public download of the PDF saved by the owner. Only our storage origin is fetched. */
export async function GET() {
  const { cv_url } = await getSettings();
  if (!cv_url) return new Response('No CV is currently available.',{status:404});
  try {
    const url = new URL(cv_url);
    const storage = new URL(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://invalid.local');
    if(url.origin !== storage.origin || !url.pathname.startsWith('/storage/v1/object/public/media/')) {
      // External links may be used, but never fetched server-side.
      if(url.protocol !== 'https:') return new Response('Invalid PDF URL.',{status:400});
      return Response.redirect(url.href,302);
    }
    const result = await fetch(url,{redirect:'error',signal:AbortSignal.timeout(10000)});
    if(!result.ok || Number(result.headers.get('content-length') || 0) > 6*1024*1024) throw new Error('Unavailable');
    const reader = result.body?.getReader();
    if(!reader) throw new Error('Unavailable');
    const chunks: Uint8Array[]=[]; let size=0;
    while(true) {const {done,value}=await reader.read(); if(done) break; size+=value.length; if(size>6*1024*1024){await reader.cancel();throw new Error('Too large');} chunks.push(value);}
    const bytes = Buffer.concat(chunks);
    if(bytes.subarray(0,5).toString()!=='%PDF-') throw new Error('Invalid PDF');
    return new Response(bytes,{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="hirun-hansaka.pdf"','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  } catch { return new Response('The PDF is temporarily unavailable.',{status:502}); }
}
