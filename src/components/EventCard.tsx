import { ArrowRight } from 'lucide-react';
import type { CampusEvent, ClubRoute } from '../data/campusData';

interface EventCardProps {
  event: CampusEvent;
  isConfirmed: boolean;
  onToggleRsvp: (eventId: string, clubId: Exclude<ClubRoute, 'overview'>) => void;
  onOpenAnnouncements?: (clubId: Exclude<ClubRoute, 'overview'>) => void;
  showClubLabel?: boolean;
}

const CLUB_LABELS: Record<string, string> = {
  'ai-club': 'AI Club',
  'comp-intel': 'Comp. Intelligence',
  cultural: 'Cultural Events',
};

export function EventCard({
  event,
  isConfirmed,
  onToggleRsvp,
  onOpenAnnouncements,
  showClubLabel = false,
}: EventCardProps) {
  const registeredCount = event.registered + (isConfirmed ? 1 : 0);
  const clubId = event.club as Exclude<ClubRoute, 'overview'>;

  return (
    <article className="h-full flex flex-col justify-between gap-4 p-6 rounded-lg bg-light-surface border border-light-outline-variant">
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-mono-md text-light-primary tabular-nums whitespace-nowrap">
            {event.dateLabel}
          </span>
          <span
            className={`font-label text-label-sm whitespace-nowrap ${
              isConfirmed
                ? 'text-success'
                : event.status === 'Open'
                  ? 'text-on-success-container'
                  : 'text-light-secondary'
            }`}
          >
            {isConfirmed ? 'Confirmed' : event.status}
          </span>
        </div>

        <h3 className="font-title text-title-lg text-light-on-surface text-balance">
          {event.title}
        </h3>

        <p className="font-body text-body-md text-light-on-surface-variant">
          {event.description}
        </p>
      </div>

      <footer className="pt-3 border-t border-light-outline-variant flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-sm text-light-on-surface-variant truncate">
              {event.venue}
            </span>
            <span className="font-label text-label-sm text-light-outline tabular-nums">
              {showClubLabel ? `${CLUB_LABELS[event.club] || event.club} · ` : ''}
              {registeredCount}/{event.capacity} spots
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleRsvp(event.id, clubId)}
            className={`px-3.5 py-1.5 rounded-[8px] font-label text-label-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              isConfirmed
                ? 'bg-success-container text-on-success-container hover:bg-success-container/80'
                : event.status === 'Open'
                  ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                  : 'bg-light-surface text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            {isConfirmed
              ? 'Confirmed'
              : event.status === 'Open'
                ? 'RSVP'
                : 'Join Waitlist'}
          </button>
        </div>

        {onOpenAnnouncements && (
          <button
            type="button"
            onClick={() => onOpenAnnouncements(clubId)}
            className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:text-light-primary-container self-start cursor-pointer"
          >
            <span>Go to announcements &amp; check-in</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </footer>
    </article>
  );
}
