import type { Metadata } from 'next';
import Link from 'next/link';
import Gallery from '@/components/Gallery';
import PageHero from '@/components/PageHero';
import PartnerCard from '@/components/PartnerCard';
import { getEvents, getPartners, getPrograms, getSettings } from '@/lib/data';
import { capitalise, dateRangeLabel, eventDateParts, parseDate } from '@/lib/format';
import type { EventRow } from '@/lib/types';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Programs & Events' };

function EventCard({ event, past }: { event: EventRow; past?: boolean }) {
  const d = eventDateParts(event.event_date);
  const end = event.end_date && event.end_date > event.event_date ? event.end_date : null;
  const sameMonth =
    end !== null &&
    parseDate(end).year === parseDate(event.event_date).year &&
    parseDate(end).month === parseDate(event.event_date).month;
  const dayText = sameMonth && end ? `${Number(d.day)}–${Number(parseDate(end).day)}` : d.day;
  return (
    <div className={`event-card ${past ? 'event-past' : 'event-upcoming'}`}>
      <div className={`event-date-box${past ? ' past' : ''}`}>
        <span className="event-month">{d.month}</span>
        <span className={`event-day${dayText.length > 2 ? ' event-day-range' : ''}`}>{dayText}</span>
        <span className="event-year">{d.year}</span>
      </div>
      <div className="event-details">
        <span className={`event-badge badge-${event.badge}`}>{capitalise(event.badge)}</span>
        <h3 className="event-title">{event.title}</h3>
        {event.description && <p className="event-desc">{event.description}</p>}
        <Gallery images={event.image_urls} label={event.title} />
        {event.stakeholders && (
          <p className="event-stakeholders"><strong>Stakeholders:</strong> {event.stakeholders}</p>
        )}
        <div className="event-meta">
          {end && <span>📅 {dateRangeLabel(event.event_date, end)}</span>}
          {event.location && <span>📍 {event.location}</span>}
          {!past && event.time_label && <span>🕘 {event.time_label}</span>}
          {past && event.outcome && <span>✅ {event.outcome}</span>}
        </div>
      </div>
    </div>
  );
}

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
