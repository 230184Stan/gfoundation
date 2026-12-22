import Gallery from './Gallery';
import { capitalise, dateRangeLabel, eventDateParts, parseDate } from '@/lib/format';
import type { EventRow } from '@/lib/types';

export default function EventCard({
  event,
  past,
  compact,
}: {
  event: EventRow;
  past?: boolean;
  compact?: boolean;
}) {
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
        {!compact && <Gallery images={event.image_urls} label={event.title} />}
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
