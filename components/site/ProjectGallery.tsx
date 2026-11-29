'use client';
import { useRef, useState } from 'react';
import type { ProjectImage } from '../../lib/types';

export default function ProjectGallery({images, title}:{images:ProjectImage[]; title:string}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index,setIndex] = useState(0);
  const [zoom,setZoom] = useState(false);
  const touch = useRef(0);
  if (!images.length) return null;
  const move = (n:number) => {setIndex(i=>(i+n+images.length)%images.length);setZoom(false);};
  return <>
    <div className="project-gallery-grid">{images.map((image,i)=><figure key={image.id || i}>
      <button type="button" onClick={()=>{setIndex(i);setZoom(false);dialog.current?.showModal();}} aria-label={`Enlarge ${image.caption || `${title} image ${i+1}`}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}<img src={image.image_url} alt={image.caption || `${title} detail ${i+1}`} loading="lazy" />
      </button>{image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>)}</div>
    <dialog ref={dialog} className="gallery-lightbox" aria-label={`${title} image viewer`} onKeyDown={e=>{
      e.stopPropagation();
      if(e.key==='ArrowRight') {e.preventDefault();move(1);}
      if(e.key==='ArrowLeft') {e.preventDefault();move(-1);}
    }} onTouchStart={e=>{touch.current=e.changedTouches[0].clientX;}} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-touch.current;if(!zoom && Math.abs(dx)>60)move(dx<0?1:-1);}}>
      <div className="gallery-toolbar"><span aria-live="polite">{index+1} / {images.length}</span>
        <button type="button" onClick={()=>setZoom(!zoom)}>{zoom?'Fit image':'Zoom in'}</button>
        <button type="button" onClick={()=>dialog.current?.close()} autoFocus>Close</button></div>
      <div className="gallery-stage" data-zoom={zoom}>
        {/* eslint-disable-next-line @next/next/no-img-element */}<img src={images[index]?.image_url} alt={images[index]?.caption || `${title} detail ${index+1}`} />
      </div>
      <div className="gallery-toolbar"><button type="button" onClick={()=>move(-1)} disabled={images.length<2}>Previous</button>
        <p>{images[index]?.caption}</p><button type="button" onClick={()=>move(1)} disabled={images.length<2}>Next</button></div>
    </dialog>
  </>;
}
