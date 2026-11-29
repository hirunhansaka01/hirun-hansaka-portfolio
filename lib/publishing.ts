import { requireSession } from './auth';
import { supabaseAdmin } from './supabase';
import { saveProjectOp, saveSettingsOp } from './admin-ops';
import { logActivity } from './queries';
export async function saveSettingsDraft(payload: Record<string,unknown>) {
  const session = await requireSession();
  const sb = supabaseAdmin();
  const id = `settings:${session.sub}`;
  const { data: existing } = await sb.from('content_drafts').select('payload').eq('id',id).maybeSingle();
  const { error } = await sb.from('content_drafts').upsert({id,payload:{...(existing?.payload || {}),...payload},updated_at:new Date().toISOString()});
  if(error) throw error;
}
export async function restoreRevision(id: string) {
  const session = await requireSession();
  const sb = supabaseAdmin();
  const { data: rev, error } = await sb.from('content_revisions').select('*').eq('id',id).single();
  if(error || !rev) throw new Error('Revision not found.');
  // Restore historical content as a draft, never silently overwrite the public site.
  if(rev.entity_type === 'site_settings') await saveSettingsDraft(rev.snapshot);
  else if(rev.entity_type === 'projects') {
    const snapshot = rev.snapshot;
    const imgs = snapshot.gallery_details || [];
    await saveProjectOp({...snapshot,id:undefined,slug:`${snapshot.slug}-restored-${Date.now()}`,status:'draft', gallery:imgs.map((i:{image_url:string})=>i.image_url),gallery_captions:imgs.map((i:{caption:string})=>i.caption)});
  } else if (['skills','services','social_links'].includes(rev.entity_type)) {
    const {error} = await sb.from('content_drafts').upsert({id:`restore:${session.sub}:${id}`,payload:{entity_type:rev.entity_type,snapshot:rev.snapshot},updated_at:new Date().toISOString()});
    if(error) throw error;
  } else throw new Error('This revision type is not supported.');
  await logActivity('Restored revision as draft', rev.entity_type, rev.entity_id, session.email);
}

export async function publishListRestore(id: string) {
  const session = await requireSession();
  if (!id.startsWith(`restore:${session.sub}:`)) throw new Error('Not your draft.');
  const sb = supabaseAdmin();
  const {data} = await sb.from('content_drafts').select('payload').eq('id',id).single();
  const columns: Record<string,string[]> = {
    skills:['id','label','group_name','sort_order'],
    services:['id','title','number','note','sort_order'],
    social_links:['id','label','url','handle','sort_order'],
  };
  const table = data?.payload.entity_type;
  if(!columns[table]) throw new Error('Invalid restore draft.');
  const row = Object.fromEntries(columns[table].map(k=>[k,data!.payload.snapshot[k]]));
  const {error} = await sb.from(table).upsert(row);
  if(error) throw error;
  await sb.from('content_drafts').delete().eq('id',id);
  await logActivity('Published restored list entry',table,String(row.id),session.email);
}
