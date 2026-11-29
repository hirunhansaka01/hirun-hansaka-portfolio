import { getSession } from '../lib/auth';
import { supabaseAdmin } from '../lib/supabase';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ThemeProvider from '../components/site/ThemeProvider';
import SiteHeader from '../components/site/SiteHeader';
import WorkGrid from '../components/site/WorkGrid';
import ContactForm from '../components/site/ContactForm';
import Reveal from '../components/site/Reveal';
import SiteFooter from '../components/site/SiteFooter';
import BackToTop from '../components/site/BackToTop';
import Typewriter from '../components/site/Typewriter';
import HeroParallax from '../components/site/HeroParallax';
import ScrubText from '../components/site/ScrubText';
import { getPublicSiteData } from '../lib/queries';

export const revalidate = 60;

/**
 * The dashboard stores one editable line, e.g.
 *   "Web developer, graphic designer & visual content creator."
 * The hero types each role in turn, so split it on commas / ampersands / "and"
 * while keeping the words intact. Falls back to a single phrase when the owner
 * writes something that does not split into roles.
 */
function heroRoles(roleLine?: string | null): string[] {
  const fallback = ['Web developer', 'Graphic designer', 'Visual content creator'];
  const raw = (roleLine || '').trim();
  if (!raw) return fallback;
  const parts = raw
    .replace(/\.$/, '')
    .split(/\s*(?:,|&|\band\b|\+)\s*/i)
    .map((p) => p.trim())
    .filter((p) => p.length > 1);
  return parts.length > 1 ? parts : [raw.replace(/\.$/, '')];
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{preview?: string}> }) {
  const data = await getPublicSiteData();
  let settings = data.settings;
  const { projects, projectImages, skills, services, socials } = data;
  const query = await searchParams;
  if (query.preview === 'settings') {
    const session = await getSession();
    if (!session) notFound();
    const {data: draft} = await supabaseAdmin().from('content_drafts').select('payload').eq('id', `settings:${session.sub}`).maybeSingle();
    if (draft) settings = {...settings, ...draft.payload};
  }

  return (
    <ThemeProvider defaultTheme={settings.default_theme} tokens={settings.theme}>
      <HeroParallax />
      {query.preview === 'settings' && <div className="preview-banner">Private draft preview — not published. <a href="/admin/history">Back to publishing</a></div>}

      <a className="skip-link" href="#work">
        Skip to work
      </a>

      <SiteHeader wordmark={settings.wordmark || 'HIRUN HANSAKA'} ownerName={settings.owner_name || 'Hirun Hansaka'} />

      <main id="top" className="page-enter">
        {/* ---------------- HERO ---------------- */}
        <section className="shell hero" data-hero-stage>
          <div className="hero-grid">
            <div className="hero-copy">
              <span className="hero-greet">
                <span className="hero-greet-rule" aria-hidden="true" />
                {settings.hero_greeting || 'Hey there'}
              </span>

              <h1 className="hero-intro" data-ready="true">
                <span className="split-line">
                  <span style={{ ['--line-delay' as string]: '120ms' }}>I am</span>
                </span>
                <span className="split-line">
                  <span className="hero-name" style={{ ['--line-delay' as string]: '210ms' }}>
                    {settings.owner_name || 'Hirun Hansaka'}
                  </span>
                </span>
              </h1>

              <p className="hero-role">
                <Typewriter
                  phrases={heroRoles(settings.hero_roles || settings.role_line)}
                  startDelay={settings.hero_type_start ?? 260}
                  speed={settings.hero_type_speed ?? 62}
                  deleteSpeed={settings.hero_type_delete_speed ?? 26}
                  holdTime={settings.hero_type_hold ?? 1500}
                  loop={settings.hero_type_loop ?? true}
                  caret={settings.hero_type_caret ?? true}
                />
              </p>

              {settings.hero_tagline ? (
                <span className="hero-tagline">{settings.hero_tagline}</span>
              ) : null}

              <p className="hero-blurb">
                {settings.about_body ||
                  'A Sri Lankan developer and creative professional building useful, considered digital experiences.'}
              </p>

              <div className="hero-actions">
                <a className="btn btn--accent" href="#work">
                  {settings.hero_cta_primary || 'View my work'}
                </a>
                <a className="btn" href="#contact">
                  {settings.hero_cta_secondary || 'Start a project'}
                </a>
              </div>
            </div>

            <div className="hero-media">
              <div className="portrait-frame portrait-frame--hero">
                {settings.profile_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={settings.profile_image_url}
                    alt={`Portrait of ${settings.owner_name || 'Hirun Hansaka'}`}
                  />
                ) : (
                  <div className="portrait-placeholder">
                    Profile photograph
                    <br />
                    upload from dashboard
                  </div>
                )}
              </div>

            </div>
          </div>
        </section>

        {/* ---------------- MARQUEE ---------------- */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <span key={dup}>
                WEB DEVELOPMENT · UI/UX · GRAPHIC DESIGN · APPLICATIONS · CREATIVE EXPERIMENTS ·
                PYTHON · TYPESCRIPT · AI &amp; AUTOMATION · VIDEO EDITING · MUSIC · WORDPRESS ·
              </span>
            ))}
          </div>
        </div>

        {/* ---------------- 01 / WORK ---------------- */}
        <section id="work" className="shell section" style={{ borderTop: 0 }}>
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">{settings.work_label || '01 / SELECTED WORK'}</span>
              <h2 className="title-section" style={{ marginTop: '0.9rem' }}>
                <ScrubText text={settings.work_heading || "Things I've made."} />
              </h2>
            </div>
            <Link href="/work" className="link-arrow">
              All projects
              <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2 10L10 2M4 2h6v6" stroke="currentColor" strokeWidth="1.3" fill="none" />
              </svg>
            </Link>
          </Reveal>

          <Reveal delay={80}>
            <WorkGrid projects={projects} images={projectImages} />
          </Reveal>
        </section>

        {/* ---------------- 02 / ABOUT ---------------- */}
        <section id="about" className="shell section">
          <div className="about-grid">
            <div>
              <Reveal>
                <span className="eyebrow">{settings.about_label || '02 / ABOUT'}</span>
                <h2 className="title-section" style={{ marginTop: '0.9rem' }}>
                  <ScrubText text={settings.about_heading || 'A little about what I do.'} />
                </h2>
                <p className="lede" style={{ marginTop: '1.25rem' }}>
                  {settings.about_body}
                </p>
                {settings.cv_url ? <a className="link-arrow" href={query.preview === 'settings' ? settings.cv_url : '/api/cv'} target="_blank" rel="noopener noreferrer" download>
                  {settings.cv_label || 'Download CV'} ↗
                </a> : null}
                {settings.about_bio_long ? (
                  <p className="body-muted" style={{ maxWidth: '46ch' }}>
                    {settings.about_bio_long}
                  </p>
                ) : null}
                <div className="about-actions">
                  <a className="link-arrow" href="#contact">
                    Work with me
                    <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M2 10L10 2M4 2h6v6" stroke="currentColor" strokeWidth="1.3" fill="none" />
                    </svg>
                  </a>
                  <a className="link-arrow" href="/work">
                    All projects
                  </a>
                </div>
              </Reveal>

            </div>

            <div>
              <Reveal delay={60}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    paddingBottom: '0.75rem',
                    borderBottom: '1px solid var(--line)',
                  }}
                >
                  <span className="meta">Disciplines &amp; curiosities</span>
                  <span className="meta" style={{ color: 'var(--accent)' }}>
                    {String(skills.length).padStart(2, '0')} focus areas
                  </span>
                </div>
              </Reveal>

              <div className="skill-index">
                {skills.length ? (
                  skills.map((s, i) => (
                    <Reveal key={s.id} delay={i * 40} as="div" className="skill-row">
                      <span className="num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="name">{s.label}</span>
                      <span className="group">{s.group_name || 'Practice'}</span>
                    </Reveal>
                  ))
                ) : (
                  <div className="skill-row">
                    <span className="num">01</span>
                    <span className="name">Add your skills in the dashboard</span>
                    <span className="group">—</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- 03 / SERVICES ---------------- */}
        <section id="services" className="shell section">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">{settings.services_label || '03 / SERVICES'}</span>
              <h2 className="title-section" style={{ marginTop: '0.9rem' }}>
                <ScrubText text={settings.services_heading || 'What I can create.'} />
              </h2>
            </div>
          </Reveal>

          <div className="service-list">
            {services.length ? (
              services.map((s, i) => (
                <Reveal key={s.id} delay={i * 50} as="div" className="service-item">
                  <span className="s-num">{s.number || String(i + 1).padStart(2, '0')}</span>
                  <span className="s-title">{s.title}</span>
                  <span className="s-note">{s.note || ''}</span>
                </Reveal>
              ))
            ) : (
              <div className="service-item">
                <span className="s-num">01</span>
                <span className="s-title">Add services in the dashboard</span>
                <span className="s-note" />
              </div>
            )}
          </div>
        </section>

        {/* ---------------- 05 / CONTACT ---------------- */}
        <section id="contact" className="shell section">
          <div className="contact-grid">
            <div>
              <Reveal>
                <span className="eyebrow">{settings.contact_label || '05 / CONTACT'}</span>
                <h2 className="contact-heading" style={{ marginTop: '1rem' }}>
                  {(settings.contact_heading || 'HAVE SOMETHING INTERESTING IN MIND?')
                    .split(' ')
                    .reduce<string[][]>((lines, word) => {
                      const last = lines[lines.length - 1];
                      if (last && last.join(' ').length + word.length < 16) last.push(word);
                      else lines.push([word]);
                      return lines;
                    }, [])
                    .map((line, i) => (
                      <span key={i} style={{ display: 'block' }}>
                        <ScrubText text={line.join(' ')} />
                      </span>
                    ))}
                </h2>
              </Reveal>

              <Reveal delay={100} style={{ marginTop: '2rem' }}>
                <div className="contact-list">
                  {settings.contact_email ? (
                    <a href={`mailto:${settings.contact_email}`}>
                      <span className="cl-label">Email</span>
                      <span>{settings.contact_email}</span>
                    </a>
                  ) : null}
                  {settings.contact_whatsapp ? (
                    <a href={`https://wa.me/${settings.contact_whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer noopener">
                      <span className="cl-label">WhatsApp</span>
                      <span>{settings.contact_phone || settings.contact_whatsapp}</span>
                    </a>
                  ) : null}
                  {settings.contact_location ? (
                    <a href="#contact" aria-disabled="true" style={{ pointerEvents: 'none' }}>
                      <span className="cl-label">Based in</span>
                      <span>{settings.contact_location}</span>
                    </a>
                  ) : null}
                  {socials.map((s) => (
                    <a key={s.id} href={s.url} target={s.url.startsWith('http') ? '_blank' : undefined} rel="noreferrer noopener">
                      <span className="cl-label">{s.label}</span>
                      <span>{s.handle || s.url.replace(/^https?:\/\/(www\.)?/, '')}</span>
                    </a>
                  ))}
                </div>
              </Reveal>
            </div>

            <Reveal delay={140}>
              <div style={{ border: '1px solid var(--line)', padding: 'clamp(1.25rem, 3vw, 2rem)', background: 'var(--bg-elevated)' }}>
                <span className="eyebrow eyebrow--muted">
                  {settings.contact_cta_label || 'Start a project'}
                </span>
                <div style={{ marginTop: '1.25rem' }}>
                  <ContactForm services={services.map(s=>s.title)} />
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <BackToTop />

      <SiteFooter
        wordmark={settings.wordmark || 'HIRUN HANSAKA'}
        tagline={settings.footer_tagline || 'Designed with curiosity. Built with purpose.'}
        note={settings.footer_note}
        socials={socials}
      />
    </ThemeProvider>
  );
}
