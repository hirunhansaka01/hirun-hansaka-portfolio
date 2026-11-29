/** Automatic, theme-aware typographic artwork when no cover photo is supplied. */
export default function ProjectCover({title}:{title:string}) {
  return <div className="project-auto-cover" role="img" aria-label={`${title} — project title cover`}>
    <span className="project-auto-mark" aria-hidden="true">H</span>
    <span className="project-auto-title" aria-hidden="true">{title || 'Untitled project'}</span>
    <span className="project-auto-signature" aria-hidden="true">Hirun Hansaka</span>
  </div>;
}
