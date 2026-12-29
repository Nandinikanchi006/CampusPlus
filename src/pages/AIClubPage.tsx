import { useState } from 'react';
import { ArrowUpRight, Megaphone, Terminal } from 'lucide-react';
import {
  AI_CLUB_PROJECTS,
  CAMPUS_EVENTS,
  type ClubRoute,
  type ProjectItem,
} from '../data/campusData';
import { AnnouncementsFeed } from '../components/AnnouncementsFeed';
import { EventCard } from '../components/EventCard';
import { OrganizerConsole } from '../components/OrganizerConsole';
import { ProjectModal } from '../components/ProjectModal';
import { ResilientImage } from '../components/ResilientImage';
import { useAuth } from '../contexts/AuthContext';

interface AIClubPageProps {
  rsvps: Record<string, boolean>;
  onToggleRsvp: (eventId: string, clubId: Exclude<ClubRoute, 'overview'>) => void;
  onOpenSignIn: () => void;
  onOpenCheckIn: (sessionCode: string) => void;
  onOpenAnnouncements: (clubId: Exclude<ClubRoute, 'overview'>) => void;
}

export function AIClubPage({
  rsvps,
  onToggleRsvp,
  onOpenSignIn,
  onOpenCheckIn,
  onOpenAnnouncements,
}: AIClubPageProps) {
  const { user, isOrganizer } = useAuth();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const aiEvents = CAMPUS_EVENTS.filter((ev) => ev.club === 'ai-club');

  return (
    <>
      {/* 1. AI Club Intro Hero */}
      <section className="bg-light-background pt-12 pb-12 lg:pt-16 lg:pb-16 border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="flex flex-wrap items-center gap-2 font-label text-label-sm">
                <span className="text-light-primary">Student AI Collective</span>
                <span className="text-light-outline" aria-hidden="true">·</span>
                <span className="text-on-success-container tabular-nums">
                  340+ Active Builders
                </span>
              </div>

              <h1 className="font-display text-display-lg text-light-on-surface text-balance">
                Build Real AI Systems Together on Campus
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl text-pretty">
                A student-run engineering community shipping open-source machine learning tools,
                hosting weekend hackathons, and sharing live session check-in links directly inside
                club announcements.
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
                  href="#hackathons"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-surface text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
                >
                  <Terminal className="w-5 h-5" aria-hidden="true" />
                  <span>Explore Hackathons</span>
                </a>
              </div>
            </div>

            {/* Club Quick Metrics Card */}
            <div className="lg:col-span-5">
              <div className="p-6 rounded-xl bg-light-surface border border-light-outline-variant flex flex-col gap-6">
                <div className="flex items-center justify-between gap-3 border-b border-light-outline-variant pb-4">
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">
                      Spring Build Lab
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Wednesdays · Engineering 204
                    </p>
                  </div>
                  <span className="font-label text-label-sm px-3 py-1 rounded-[8px] bg-light-surface-container-low text-light-primary whitespace-nowrap shrink-0">
                    {isOrganizer ? 'Organizer Access' : user ? 'Member View' : 'Open Showcase'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-light-surface-container-low">
                    <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                      28
                    </p>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      Shipped Projects
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-light-surface-container-low">
                    <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                      $12K
                    </p>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      Hackathon Grants
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-light-on-surface-variant font-label text-label-sm">
                  <span>GPU Cluster Access Included</span>
                  <span className="text-success">Open to all majors</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Upcoming Hackathons */}
      <section
        id="hackathons"
        className="py-16 bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl flex flex-col gap-2">
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Upcoming Hackathons
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                RSVP to save your spot and head straight to announcements for organizer check-in QR
                links.
              </p>
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
              {aiEvents.length} Events This Semester
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {aiEvents.map((event) => (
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

      {/* 3. Project Showcase Grid */}
      <section id="projects" className="py-16 bg-light-background">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10 flex flex-col gap-2">
            <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
              Student Project Showcase
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Built and demoed by club members during weekly build nights and semester showcases.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {AI_CLUB_PROJECTS.map((project) => (
              <article
                key={project.id}
                className="h-full flex flex-col rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden group"
              >
                <div className="overflow-hidden">
                  <ResilientImage
                    src={project.image}
                    alt={project.imageAlt}
                    className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackLabel={project.title}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      {project.title}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {project.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {project.tags.join(' · ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:text-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Details</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Club Announcements & Shared QR Check-In Feed (Signed-in Members) */}
      <AnnouncementsFeed
        clubId="ai-club"
        heading="AI Club Announcements"
        subtitle="Organizers share build-night reminders and attendance QR check-in links right here. Sign in to view updates and join the discussion."
        onOpenSignIn={onOpenSignIn}
        onOpenCheckIn={onOpenCheckIn}
      />

      {/* 5. Organizer-Only QR Generator & CSV Attendance Console */}
      <OrganizerConsole
        clubId="ai-club"
        clubName="AI Club"
        codePrefix="CP-AI"
        defaultSessionName="Wednesday Build Night · RAG Agents"
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </>
  );
}
