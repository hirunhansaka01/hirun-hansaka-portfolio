import { saveSettingsDraft, restoreRevision, publishListRestore } from '../../../../lib/publishing';
import { supabaseAdmin } from '../../../../lib/supabase';
import { logActivity } from '../../../../lib/queries';
import { accountOp } from '../../../../lib/account-ops';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getSession } from '../../../../lib/auth';
import {
  addContentOp,
  deleteContentOp,
  deleteMessageOp,
  deleteProjectOp,
  duplicateProjectOp,
  moveProjectOp,
  saveProjectOp,
  saveSettingsOp,
  setMessageStatusOp,
  toggleProjectOp,
} from '../../../../lib/admin-ops';
import { deleteReplyOp, sendReplyOp, testMailOp } from '../../../../lib/mail-ops';

/** Single authenticated mutation endpoint for the admin dashboard. */

function refresh(scope?: string) {
  revalidatePath('/');
  revalidatePath('/work');
  revalidatePath('/work/[slug]', 'page');
  revalidatePath('/admin');
  if (scope) revalidatePath(scope);
}

export async function POST(req: Request) {
  const origin = req.headers.get('origin');
  if (origin && origin !== new URL(req.url).origin && new URL(origin).host !== req.headers.get('host')) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Your session expired. Please sign in again.' }, { status: 401 });
  }

  let body: { op?: string; payload?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const op = body.op ?? '';
  const p = body.payload ?? {};

  try {
    switch (op) {
      case 'publishListRestore':
        await publishListRestore(String(p.id || ''));
        refresh('/admin/history');
        refresh('/admin/content');
        return NextResponse.json({ok:true,message:'Restored content published.'});
      case 'saveSettingsDraft':
        await saveSettingsDraft(p);
        return NextResponse.json({ok:true,message:'Private preview saved. Public content is unchanged.'});
      case 'publishSettingsDraft': {
        const sb = supabaseAdmin();
        const id = `settings:${session.sub}`;
        const {data} = await sb.from('content_drafts').select('payload').eq('id',id).single();
        if(!data) throw new Error('No settings draft to publish.');
        await saveSettingsOp(data.payload);
        await sb.from('content_drafts').delete().eq('id',id);
        refresh('/admin/history');
        return NextResponse.json({ok:true,message:'Settings draft published.'});
      }
      case 'restoreRevision':
        await restoreRevision(String(p.id || ''));
        refresh('/admin/history');
        return NextResponse.json({ok:true,message:'Restored safely: settings are in private preview, projects in a draft copy, and list entries in pending restores.'});
      case 'setEnquiryStage': {
        if(!['new','discussing','in_progress','closed'].includes(String(p.stage))) throw new Error('Invalid enquiry stage.');
        const {error} = await supabaseAdmin().from('contact_messages').update({enquiry_stage:p.stage}).eq('id',String(p.id));
        if(error) throw error;
        await logActivity('Updated enquiry stage','contact_message',String(p.id),session.email);
        refresh('/admin/messages');
        return NextResponse.json({ok:true});
      }
      case 'updateAccount':
      case 'createUser':
      case 'deleteUser':
        await accountOp(op, p);
        revalidatePath('/admin', 'layout');
        return NextResponse.json({ ok: true, message: op === 'updateAccount' ? 'Account updated.' : op === 'createUser' ? 'Editor account created.' : 'Account removed.' });
      case 'saveProject': {
        const result = await saveProjectOp(p);
        refresh('/admin/projects');
        return NextResponse.json({ ok: true, ...result, message: 'Project saved.' });
      }
      case 'deleteProject':
        await deleteProjectOp(String(p.id ?? ''));
        refresh('/admin/projects');
        return NextResponse.json({ ok: true, message: 'Project deleted.' });
      case 'toggleProject':
        await toggleProjectOp(String(p.id ?? ''), String(p.next ?? ''));
        refresh('/admin/projects');
        return NextResponse.json({ ok: true });
      case 'moveProject':
        await moveProjectOp(String(p.id ?? ''), String(p.dir ?? 'up'));
        await logActivity('Reordered project','project',String(p.id),session.email);
        refresh('/admin/projects');
        return NextResponse.json({ ok: true });
      case 'duplicateProject':
        await duplicateProjectOp(String(p.id ?? ''));
        refresh('/admin/projects');
        return NextResponse.json({ ok: true, message: 'Duplicated.' });
      case 'setMessageStatus':
        await setMessageStatusOp(String(p.id ?? ''), String(p.status ?? ''));
        refresh('/admin/messages');
        return NextResponse.json({ ok: true });
      case 'deleteMessage':
        await deleteMessageOp(String(p.id ?? ''));
        refresh('/admin/messages');
        return NextResponse.json({ ok: true });
      case 'sendReply': {
        const result = await sendReplyOp(p);
        refresh('/admin/messages');
        return NextResponse.json(result);
      }
      case 'deleteReply':
        await deleteReplyOp(String(p.id ?? ''));
        refresh('/admin/messages');
        return NextResponse.json({ ok: true, message: 'Reply deleted.' });
      case 'testMail':
        return NextResponse.json(await testMailOp());
      case 'saveSettings':
        await saveSettingsOp(p);
        refresh('/admin/settings');
        refresh('/admin/content');
        return NextResponse.json({ ok: true, message: 'Settings saved.' });
      case 'addContent':
        await addContentOp(String(p.kind ?? ''), (p.data as Record<string, unknown>) ?? {});
        await logActivity('Added content', String(p.kind), null, session.email);
        refresh('/admin/content');
        return NextResponse.json({ ok: true, message: 'Added.' });
      case 'deleteContent':
        await deleteContentOp(String(p.kind ?? ''), String(p.id ?? ''));
        await logActivity('Deleted content', String(p.kind), String(p.id), session.email);
        refresh('/admin/content');
        return NextResponse.json({ ok: true, message: 'Removed.' });
      default:
        return NextResponse.json({ error: `Unknown operation: ${op}` }, { status: 400 });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Something went wrong.';
    console.error('[admin mutation]', op, message);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
