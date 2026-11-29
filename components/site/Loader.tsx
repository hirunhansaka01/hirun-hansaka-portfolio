'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/** Name-only intro on each public navigation; no simulated loading progress. */
export default function Loader({ name }: { name: string }) {
  const pathname = usePathname();
  const [show, setShow] = useState(true);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    setShow(true); setDone(false);
    document.documentElement.dataset.intro = 'running';
    document.body.classList.add('no-scroll');
    let closing = false;
    let exit: ReturnType<typeof setTimeout>;
    let minimum: ReturnType<typeof setTimeout>;
    const finish = () => {
      if (closing) return;
      closing = true;
      setDone(true);
      document.documentElement.dataset.intro = 'done';
      document.body.classList.remove('no-scroll');
      exit = setTimeout(() => setShow(false), 450);
    };
    const ready = () => {
      const remaining = Math.max(0, 1100 - (performance.now() - start));
      minimum = setTimeout(finish, remaining);
    };
    const start = performance.now();
    if (document.readyState === 'complete') ready();
    else window.addEventListener('load', ready, { once: true });
    const safety = setTimeout(finish, 3000);
    return () => {
      clearTimeout(minimum); clearTimeout(exit); clearTimeout(safety);
      window.removeEventListener('load', ready);
      document.body.classList.remove('no-scroll');
      document.documentElement.dataset.intro = 'done';
    };
  }, [pathname]);
  if (!show) return null;
  return <div className="name-intro" data-done={done} role="status" aria-label={`Loading ${name || 'Hirun Hansaka'}`}>
    <span className="name-intro-text">{name || 'Hirun Hansaka'}</span>
  </div>;
}
