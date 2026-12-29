import { Camera, Megaphone } from 'lucide-react';
import { CAMPUS_EVENTS, IMAGES } from '../data/campusData';
import { AnnouncementsFeed } from '../components/AnnouncementsFeed';
import { CulturalMemoriesBoard } from '../components/CulturalMemoriesBoard';
import { ResilientImage } from '../components/ResilientImage';

interface CulturalEventsPageProps {
  onOpenSignIn: () => void;
  onOpenCheckIn: (sessionCode: string) => void;
}

export function CulturalEventsPage({
  onOpenSignIn,
  onOpenCheckIn,
}: CulturalEventsPageProps) {
  const upcomingNotices = CAMPUS_EVENTS.filter((ev) => ev.club === 'cultural');

  return (
    <>
      <section className="bg-light-background pt-12 pb-12 lg:pt-16 lg:pb-16 border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center gap-6">
              <div className="flex flex-wrap items-center gap-2 font-label text-label-sm">
                <span className="text-light-primary">Campus Cultural Board</span>
                <span className="text-light-outline" aria-hidden="true">·</span>
                <span className="text-on-success-container">14 Partner Associations</span>
              </div>

              <h1 className="font-display text-display-lg text-light-on-surface text-balance">
                Announcements &amp; Memories from Campus Culture
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                Follow upcoming showcase dates, auditorium schedules, and community announcements—or
                browse and upload photo memories from past concerts, festivals, and film nights.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <a
                  href="#announcements"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
                >
                  <Megaphone className="w-5 h-5" aria-hidden="true" />
                  <span>Upcoming Announcements</span>
                </a>
                <a
                  href="#memories"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-surface text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
                >
                  <Camera className="w-5 h-5" aria-hidden="true" />
                  <span>Event Memories</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface">
                <ResilientImage
                  src={IMAGES.culturalStage}
                  alt="Student acoustic ensemble performing under warm stage lights"
                  className="w-full h-full object-cover"
                  fallbackLabel="West Auditorium Cultural Showcase"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Dates & Notices */}
      <section className="py-16 bg-light-background">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10 flex flex-col gap-2">
            <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
              Upcoming Cultural Dates
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              Open campus gatherings announced this semester. No passes required—just check the
              schedule and come celebrate with us.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {upcomingNotices.map((event) => (
              <article
                key={event.id}
                className="h-full flex flex-col justify-between gap-4 p-6 rounded-lg bg-light-surface border border-light-outline-variant"
              >
                <div className="flex flex-col gap-2.5">
                  <span className="font-mono text-mono-md text-light-primary tabular-nums">
                    {event.dateLabel}
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface text-balance">
                    {event.title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {event.description}
                  </p>
                </div>
                <p className="pt-3 border-t border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                  {event.venue}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Live Cultural Announcements Board */}
      <AnnouncementsFeed
        clubId="cultural"
        heading="Cultural Event Announcements"
        subtitle="Organizer updates on upcoming dates, setlists, and venue details. Sign in to view notices or join the conversation."
        onOpenSignIn={onOpenSignIn}
        onOpenCheckIn={onOpenCheckIn}
      />

      {/* Past Event Memories & Community Photo Uploads */}
      <CulturalMemoriesBoard onOpenSignIn={onOpenSignIn} />
    </>
  );
}
