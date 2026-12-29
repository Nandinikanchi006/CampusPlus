import { BookOpen, Megaphone } from 'lucide-react';
import {
  CAMPUS_EVENTS,
  COMP_INTEL_PAPERS,
  IMAGES,
  type ClubRoute,
} from '../data/campusData';
import { AnnouncementsFeed } from '../components/AnnouncementsFeed';
import { EventCard } from '../components/EventCard';
import { OrganizerConsole } from '../components/OrganizerConsole';
import { ResilientImage } from '../components/ResilientImage';
import { useAuth } from '../contexts/AuthContext';

interface CompIntelPageProps {
  rsvps: Record<string, boolean>;
  onToggleRsvp: (eventId: string, clubId: Exclude<ClubRoute, 'overview'>) => void;
  onOpenSignIn: () => void;
  onOpenCheckIn: (sessionCode: string) => void;
  onOpenAnnouncements: (clubId: Exclude<ClubRoute, 'overview'>) => void;
}

export function CompIntelPage({
  rsvps,
  onToggleRsvp,
  onOpenSignIn,
  onOpenCheckIn,
  onOpenAnnouncements,
}: CompIntelPageProps) {
  const { user } = useAuth();
  const events = CAMPUS_EVENTS.filter((ev) => ev.club === 'comp-intel');

  return (
    <>
      <section className="bg-light-background pt-12 pb-12 lg:pt-16 lg:pb-16 border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center gap-6">
              <div className="flex flex-wrap items-center gap-2 font-label text-label-sm">
                <span className="text-light-primary">Research Society</span>
                <span className="text-light-outline" aria-hidden="true">·</span>
                <span className="text-on-success-container tabular-nums">185 Active Researchers</span>
              </div>

              <h1 className="font-display text-display-lg text-light-on-surface text-balance">
                Computational Intelligence &amp; Theory Lab
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                Weekly paper reading groups, mechanistic interpretability labs, and collaborative
                compute grants supporting undergraduate and graduate machine learning research.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                {user ? (
                  <a
                    href="#announcements"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
                  >
                    <Megaphone className="w-5 h-5" aria-hidden="true" />
                    <span>Open Announcements</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenSignIn}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 font-label text-label-lg whitespace-nowrap cursor-pointer"
                  >
                    <Megaphone className="w-5 h-5" aria-hidden="true" />
                    <span>Sign In for Announcements</span>
                  </button>
                )}

                <a
                  href="#reading-group"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-surface text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
                >
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                  <span>View Seminars</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface">
                <ResilientImage
                  src={IMAGES.compIntelCluster}
                  alt="University GPU research lab workstation showing optimization curves"
                  className="w-full h-full object-cover"
                  fallbackLabel="Computational Intelligence Lab"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="reading-group"
        className="py-16 bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10 flex flex-col gap-2">
            <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
              Upcoming Seminars &amp; Labs
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              Reserve your bench seat and watch seminar announcements for attendance QR check-in
              links.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                isConfirmed={Boolean(rsvps[event.id])}
                onToggleRsvp={onToggleRsvp}
                onOpenAnnouncements={onOpenAnnouncements}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-light-background">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10 flex flex-col gap-2">
            <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
              Recent Student Publications
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              Open preprints and replication notes produced by our working groups.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {COMP_INTEL_PAPERS.map((paper) => (
              <article
                key={paper.id}
                className="h-full flex flex-col justify-between gap-4 p-6 rounded-lg bg-light-surface border border-light-outline-variant"
              >
                <div className="flex flex-col gap-2">
                  <p className="font-mono text-label-sm text-light-primary">{paper.venue}</p>
                  <h3 className="font-title text-title-lg text-light-on-surface text-balance">
                    {paper.title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {paper.abstract}
                  </p>
                </div>
                <p className="pt-3 border-t border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                  {paper.authors}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <AnnouncementsFeed
        clubId="comp-intel"
        heading="Seminar Announcements"
        subtitle="Weekly paper packets, room updates, and organizer-shared attendance QR codes."
        onOpenSignIn={onOpenSignIn}
        onOpenCheckIn={onOpenCheckIn}
      />

      <OrganizerConsole
        clubId="comp-intel"
        clubName="Computational Intelligence"
        codePrefix="CP-CI"
        defaultSessionName="Thursday Reading Group · Sparse Autoencoders"
      />
    </>
  );
}
