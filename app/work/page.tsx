import type { Metadata } from 'next';
import ThemeProvider from '../../components/site/ThemeProvider';
import SiteHeader from '../../components/site/SiteHeader';
import SiteFooter from '../../components/site/SiteFooter';
import BackToTop from '../../components/site/BackToTop';
import AllProjects from '../../components/site/AllProjects';
import { getPublicSiteData } from '../../lib/queries';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Work',
  description: 'Every project — web development, UI/UX, graphic design, applications and experiments.',
};

export default async function WorkIndexPage() {
  const { settings, projects, projectImages, socials } = await getPublicSiteData();

  return (
    <ThemeProvider defaultTheme={settings.default_theme} tokens={settings.theme}>
      <SiteHeader wordmark={settings.wordmark || 'HIRUN HANSAKA'} ownerName={settings.owner_name || 'Hirun Hansaka'} />
      <main className="page-enter">
        <section className="shell work-hero">
          <span className="eyebrow">Selected work / Archive</span>
          <h1>All <span className="accent">projects.</span></h1>
          <p>Explore my work in development, design and visual content.</p>
          <span className="work-hero-count">{projects.length} {projects.length === 1 ? 'project' : 'projects'}</span>
        </section>

        <section className="shell" style={{ paddingBottom: 'clamp(4rem, 8vw, 8rem)' }}>
          <AllProjects projects={projects} images={projectImages} />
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
