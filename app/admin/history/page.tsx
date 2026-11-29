import { requireSession } from '../../../lib/auth';
import { supabaseAdmin } from '../../../lib/supabase';
import RowAction from '../../../components/admin/RowActions';
export const dynamic = 'force-dynamic';
export default async function HistoryPage() {
  const session = await requireSession();
  const sb = supabaseAdmin();
  const [{data: revisions},{data: logs},{data: drafts}] = await Promise.all([
    sb.from('content_revisions').select('id,entity_type,entity_id,snapshot,created_at').order('created_at',{ascending:false}).limit(50),
    sb.from('activity_logs').select('*').order('created_at',{ascending:false}).limit(100),
    sb.from('content_drafts').select('*').like('id',`restore:${session.sub}:%`)
  ]);
  return <><div className="a-topbar"><h1 className="a-title">History & audit</h1></div>
    <section className="a-panel"><div className="a-panel-head"><h2>Content revisions</h2></div><div className="a-panel-body a-form">
      <p>Previous settings and project versions are captured before changes. Settings restore into your private preview; projects restore as separate draft copies, leaving the live project untouched. List entries restore into pending review below. Showing the latest 50.</p>
      <a className="a-btn" href="/?preview=settings" target="_blank">Open settings preview</a>
      <RowAction op="publishSettingsDraft" payload={{}} label="Publish restored settings draft" confirmText="Publish your saved settings preview?" />
      {!!drafts?.length && <h3>Pending list restores — review before publishing</h3>}
      {(drafts || []).map(d=><details key={d.id}><summary>{d.payload.entity_type}: {d.payload.snapshot.label || d.payload.snapshot.title}</summary>
        <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(d.payload.snapshot,null,2)}</pre>
        <RowAction op="publishListRestore" payload={{id:d.id}} label="Publish restored entry" confirmText="Replace or recreate this list entry with the reviewed version?" />
      </details>)}
      {(revisions || []).map(r=><details key={r.id}><summary>{new Date(r.created_at).toLocaleString()} · {r.entity_type} · {r.snapshot.title || r.snapshot.site_title || r.entity_id}</summary>
        <pre style={{whiteSpace:'pre-wrap',maxHeight:320,overflow:'auto'}}>{JSON.stringify(r.snapshot,null,2)}</pre>
        <RowAction op="restoreRevision" payload={{id:r.id}} label="Restore as draft" confirmText="Restore this version as a draft for review?" />
      </details>)}
      {!revisions?.length && <p>Revisions will appear after your next edit.</p>}
    </div></section>
    <section className="a-panel"><div className="a-panel-head"><h2>Activity · latest 100</h2></div><div className="a-panel-body">
      {(logs || []).map(l=><p key={l.id}>{new Date(l.created_at).toLocaleString()} · {l.actor || 'system'} · {l.action} · {l.entity_type}</p>)}
    </div></section>
  </>;
}
