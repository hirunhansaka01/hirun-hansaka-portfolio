'use client';
import { useEffect } from 'react';

/** Guard edited forms on reload, tab close, internal link clicks. */
export default function UnsavedGuard() {
  useEffect(() => {
    const dirty = new Set<HTMLFormElement>();
    let submitting: HTMLFormElement | null = null;
    const change = (e: Event) => { const f = (e.target as HTMLElement)?.closest('form'); if (f) dirty.add(f); };
    const submit = (e: Event) => { submitting = e.target as HTMLFormElement; };
    const saved = () => { if (submitting) dirty.delete(submitting); submitting = null; };
    const hasDirty = () => Array.from(dirty).some(f => f.isConnected);
    const unload = (e: BeforeUnloadEvent) => { if (hasDirty()) { e.preventDefault(); e.returnValue = ''; } };
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement)?.closest('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download') || a.href === location.href || !hasDirty()) return;
      if (!confirm('You have unsaved changes. Leave this page?')) { e.preventDefault(); e.stopPropagation(); }
      else dirty.clear();
    };
    document.addEventListener('input',change); document.addEventListener('change',change);
    document.addEventListener('submit',submit,true); window.addEventListener('hh:admin-saved',saved);
    window.addEventListener('beforeunload',unload); document.addEventListener('click',click,true);
    return () => {
      document.removeEventListener('input',change); document.removeEventListener('change',change);
      document.removeEventListener('submit',submit,true); window.removeEventListener('hh:admin-saved',saved);
      window.removeEventListener('beforeunload',unload); document.removeEventListener('click',click,true);
    };
  }, []);
  return null;
}
