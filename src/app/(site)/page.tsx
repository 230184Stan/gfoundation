import Link from 'next/link';
import BannerSlides from '@/components/BannerSlides';
import EventCard from '@/components/EventCard';
import { getBanner, getEvents, getNews, getObjectives, getPillars, getSettings } from '@/lib/data';
import { longDate } from '@/lib/format';

export const revalidate = 60;

const PREVIEW_COUNT = 3;
const OBJECTIVE_PREVIEW_COUNT = 6;

/** Plain-text teaser of a news body, cut at a word boundary. */
function excerpt(body: string, max = 150): string {
  const text = body.replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, '') + '…';
}

export default async function HomePage() {
  const [{ home }, pillars, banner, { upcoming, past }, news, objectives] = await Promise.all([
    getSettings(),
    getPillars(),
    getBanner('home'),
    getEvents(),
    getNews(),
    getObjectives(),
  ]);
  // Show upcoming events; if there are none, show the most recent past ones instead.
  const showingUpcoming = upcoming.length > 0;
  const eventPreview = (showingUpcoming ? upcoming : past).slice(0, PREVIEW_COUNT);
  const newsPreview = news.slice(0, PREVIEW_COUNT);
  const objectivePreview = objectives.slice(0, OBJECTIVE_PREVIEW_COUNT);
  const titleLines = home.title.split('\n');

  return (
    <>
      <section className="hero">
        <BannerSlides images={banner.images} intervalSeconds={banner.interval} />
        <div className="hero-content">
          <p className="hero-eyebrow">{home.eyebrow}</p>
          <h1 className="hero-title">
            {titleLines.map((line, i) => (
              <span key={i}>{line}</span>
            ))}
          </h1>
          <p className="hero-sub">{home.subtitle}</p>
          <div className="hero-btns">
            <Link href="/programs" className="btn btn-primary">Our Programs</Link>
            <Link href="/contact" className="btn btn-outline">Get Involved</Link>
          </div>
        </div>
      </section>

      {pillars.length > 0 && (
        <section className="pillars section">
          <div className="container">
            <h2 className="section-title">What We Stand For</h2>
            <div className="pillars-grid">
              {pillars.map((p) => (
                <div className="pillar-card" key={p.id}>
                  <div className="pillar-icon">
                    {p.icon_url ? <img src={p.icon_url} alt="" className="pillar-icon-img" loading="lazy" /> : p.icon}
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {objectivePreview.length > 0 && (
        <section className="section home-objectives-section">
          <div className="container">
            <h2 className="section-title">Our Objectives</h2>
            <div className="home-objectives-grid">
              {objectivePreview.map((o, i) => (
                <Link href="/about#objectives" className="home-objective-card" key={o.id}>
                  {o.image_urls?.[0] && (
                    <img src={o.image_urls[0]} alt="" className="home-objective-img" loading="lazy" />
                  )}
                  <div className="home-objective-body">
                    <span className="home-objective-num">{String(i + 1).padStart(2, '0')}</span>
                    <h3>{o.title}</h3>
                    <p>{excerpt(o.description, 120)}</p>
                  </div>
                </Link>
              ))}
            </div>
            <div className="center preview-more">
              <Link href="/about#objectives" className="btn btn-primary">
                {objectives.length > objectivePreview.length
                  ? `See All ${objectives.length} Objectives`
                  : 'Learn More About Us'}
              </Link>
            </div>
          </div>
        </section>
      )}

      {eventPreview.length > 0 && (
        <section className="section events-section">
          <div className="container">
            <h2 className="section-title">{showingUpcoming ? 'Upcoming Events' : 'Recent Events'}</h2>
            <div className="events-grid">
              {eventPreview.map((e) => (
                <EventCard key={e.id} event={e} past={!showingUpcoming} compact />
              ))}
            </div>
            <div className="center preview-more">
              <Link href="/programs" className="btn btn-primary">View All Programs &amp; Events</Link>
            </div>
          </div>
        </section>
      )}

      {newsPreview.length > 0 && (
        <section className="section home-news-section">
          <div className="container">
            <h2 className="section-title">Latest News</h2>
            <div className="home-news-grid">
              {newsPreview.map((n) => {
                const img = n.image_urls?.[0] || n.image_url;
                return (
                  <Link href="/news" className="home-news-card" key={n.id}>
                    {img && <img src={img} alt="" className="home-news-img" loading="lazy" />}
                    <div className="home-news-body">
                      <span className="news-tag">{n.tag}</span>
                      <span className="news-date">{n.date_label || longDate(n.published_on)}</span>
                      <h3 className="news-title">{n.title}</h3>
                      <p>{excerpt(n.body)}</p>
                      <span className="home-news-more">Read more &rarr;</span>
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="center preview-more">
              <Link href="/news" className="btn btn-primary">View All News</Link>
            </div>
          </div>
        </section>
      )}

      <section className="mission-strip">
        <div className="container">
          <p className="mission-label">Our Mission</p>
          <blockquote className="mission-quote">“{home.mission_quote}”</blockquote>
        </div>
      </section>
    </>
  );
}
