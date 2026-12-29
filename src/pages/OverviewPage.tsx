import { useState } from 'react';
import { ArrowRight, Megaphone } from 'lucide-react';
import { CAMPUS_EVENTS, IMAGES, type ClubRoute } from '../data/campusData';
import { EventCard } from '../components/EventCard';
import { ResilientImage } from '../components/ResilientImage';
import { useAuth } from '../contexts/AuthContext';

interface OverviewPageProps {
  rsvps: Record<string, boolean>;
  onToggleRsvp: (eventId: string, clubId: Exclude<ClubRoute, 'overview'>) => void;
  onNavigate: (route: ClubRoute) => void;
  onOpenAnnouncements: (clubId: Exclude<ClubRoute, 'overview'>) => void;
  onOpenSignIn: () => void;
}

const DIRECTORY_CARDS: Array<{
  route: Exclude<ClubRoute, 'overview'>;
  title: string;
  members: string;
  schedule: string;
  description: string;
  image: string;
  imageAlt: string;
}> = [
  {
    route: 'ai-club',
    title: 'AI Club',
    members: '340+ Builders',
    schedule: 'Wednesdays · Engineering 204',
    description:
      'Open-source machine learning systems, weekend hackathons, and student project showcases with announcements and live QR check-in.',
    image: IMAGES.visionRover,
    imageAlt: 'Autonomous campus rover built by the AI Club',
  },
  {
    route: 'comp-intel',
    title: 'Computational Intelligence',
    members: '185 Researchers',
    schedule: 'Thursdays · Math Sciences 312',
    description:
      'Paper reading groups, interpretability labs, and collaborative undergraduate research on optimization and neural networks.',
    image: IMAGES.compIntelCluster,
    imageAlt: 'GPU computing research lab monitors displaying optimization surfaces',
  },
  {
    route: 'cultural',
    title: 'Cultural Events',
    members: '14 Associations',
    schedule: 'Monthly · West Auditorium & Quad',
    description:
      'Upcoming cultural showcase announcements plus a shared photo memories board where students post moments after every event.',
    image: IMAGES.culturalStage,
    imageAlt: 'Student acoustic ensemble performing on the West Auditorium stage',
  },
];

export function OverviewPage({
  rsvps,
  onToggleRsvp,
  onNavigate,
  onOpenAnnouncements,
  onOpenSignIn,
}: OverviewPageProps) {
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | 'ai-club' | 'comp-intel'>('all');

  const clubEvents = CAMPUS_EVENTS.filter((e) => e.club !== 'cultural');
  const filteredEvents =
    filter === 'all' ? clubEvents : clubEvents.filter((e) => e.club === filter);

  return (
    <>
      <section className="bg-light-background pt-12 pb-12 lg:pt-16 lg:pb-16 border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center gap-6">
              <p className="font-label text-label-sm text-light-primary">
                University Student Hub · Spring 2026
              </p>
              <h1 className="font-display text-display-lg text-light-on-surface text-balance">
                Every Club, Announcement, and Event Memory in One Place
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                Sign in with your Google account to follow club announcements, scan organizer-shared
                attendance QR codes, explore student projects, and share cultural event photos.
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                {user ? (
                  <button
                    type="button"
                    onClick={() => onOpenAnnouncements('ai-club')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 font-label text-label-lg cursor-pointer whitespace-nowrap"
                  >
                    <Megaphone className="w-4 h-4" aria-hidden="true" />
                    <span>Open AI Club Announcements</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenSignIn}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 font-label text-label-lg cursor-pointer whitespace-nowrap"
                  >
                    <span>Sign In with Google</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onNavigate('cultural');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-surface text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 font-label text-label-lg cursor-pointer whitespace-nowrap"
                >
                  <span>Cultural Memories</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface">
                <ResilientImage
                  src={IMAGES.campusCommons}
                  alt="Students collaborating in the sunlit university innovation commons"
                  className="w-full h-full object-cover"
                  fallbackLabel="CampusPulse Innovation Commons"
                />
              </div>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-light-outline-variant grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                525+
              </p>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Registered Club Members
              </p>
            </div>
            <div>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                9
              </p>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Spring Campus Events
              </p>
            </div>
            <div>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                3
              </p>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Active Communities
              </p>
            </div>
            <div>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                Role-Gated
              </p>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Organizer QR &amp; CSV Export
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10 flex flex-col gap-2">
            <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
              Campus Communities
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              Open any chapter to view announcements, projects, and cultural memories.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {DIRECTORY_CARDS.map((club) => (
              <article
                key={club.route}
                className="h-full flex flex-col rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden"
              >
                <ResilientImage
                  src={club.image}
                  alt={club.imageAlt}
                  className="w-full h-48 object-cover"
                  fallbackLabel={club.title}
                />
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {club.members} · {club.schedule}
                    </p>
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      {club.title}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {club.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(club.route);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary hover:text-light-primary-container cursor-pointer self-start"
                  >
                    <span>Open {club.title}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="campus-calendar" className="py-16 bg-light-background">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl flex flex-col gap-2">
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Upcoming Club Sessions
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                RSVP to a hackathon or seminar, then open its announcements feed for check-in QR
                links shared by organizers.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-light-surface-container-low rounded-lg">
              {(
                [
                  { id: 'all', label: 'All Sessions' },
                  { id: 'ai-club', label: 'AI Club' },
                  { id: 'comp-intel', label: 'Comp. Intel' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 font-label text-label-sm rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    filter === tab.id
                      ? 'bg-light-surface text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                isConfirmed={Boolean(rsvps[event.id])}
                onToggleRsvp={onToggleRsvp}
                onOpenAnnouncements={onOpenAnnouncements}
                showClubLabel
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
