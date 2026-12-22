import type { Metadata } from 'next';
import Link from 'next/link';
import EventCard from '@/components/EventCard';
import Gallery from '@/components/Gallery';
import PageHero from '@/components/PageHero';
import PartnerCard from '@/components/PartnerCard';
import { getEvents, getPartners, getPrograms, getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Programs & Events' };

export default async function ProgramsPage() {
  const [programs, { upcoming, past }, { partners }, partnerList] = await Promise.all([
    getPrograms(),
    getEvents(),
    getSettings(),
    getPartners(),
  ]);

  return (
    <>
      <PageHero page="programs" variant="programs-hero" />

      <section className="section">
        <div className="container">
          <h2 className="section-title">Our Core Programs</h2>
          <div className="programs-list">
            {programs.map((p, i) => (
              <div className="program-item" key={p.id}>
                <div className="program-num">{String(i + 1).padStart(2, '0')}</div>
                <div className="program-body">
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <Gallery images={p.image_urls} label={p.title} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section events-section">
        <div className="container">
          <h2 className="section-title">Upcoming Events</h2>
          {upcoming.length > 0 ? (
            <div className="events-grid">
              {upcoming.map((e) => <EventCard key={e.id} event={e} />)}
            </div>
          ) : (
            <div className="no-events">
              <p>
                🗓️ No upcoming events at the moment. Check back soon or{' '}
                <Link href="/contact">contact us</Link> to get involved.
              </p>
            </div>
          )}
        </div>
      </section>

      {past.length > 0 && (
        <section className="section past-events-section">
          <div className="container">
            <h2 className="section-title">Past Events</h2>
            <div className="events-grid">
              {past.map((e) => <EventCard key={e.id} event={e} past />)}
            </div>
          </div>
        </section>
      )}

      <section className="section partners-section">
        <div className="container">
          <h2 className="section-title">Partnerships</h2>
          <p className="partners-text">{partners.text}</p>
          {partnerList.length > 0 && (
            <div className="partners-grid">
              {partnerList.map((pt) => <PartnerCard key={pt.id} partner={pt} />)}
            </div>
          )}
          <div className="center">
            <Link href="/contact" className="btn btn-primary">Partner With Us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
