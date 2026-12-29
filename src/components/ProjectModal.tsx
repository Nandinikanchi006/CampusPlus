import { useEffect } from 'react';
import { Calendar, GitBranch, Users, X } from 'lucide-react';
import type { ProjectItem } from '../data/campusData';
import { ResilientImage } from './ResilientImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      className="fixed inset-0 z-50 bg-light-on-background/70 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-light-surface border border-light-outline-variant rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <ResilientImage
            src={project.image}
            alt={project.imageAlt}
            className="w-full h-56 sm:h-64 object-cover rounded-t-xl"
            fallbackLabel={project.title}
          />
          <button
            type="button"
            aria-label="Close project details"
            onClick={onClose}
            className="absolute top-3 right-3 inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-surface/95 text-light-on-surface border border-light-outline-variant hover:bg-light-surface cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <p className="font-label text-label-sm text-light-on-surface-variant">
              {project.tags.join(' · ')} · {project.semester}
            </p>
            <h3 className="font-headline text-headline-md text-light-on-surface">
              {project.title}
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {project.summary}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-light-surface-container-low flex flex-col gap-2">
            <h4 className="font-title text-title-md text-light-on-surface">
              System Architecture
            </h4>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {project.architecture}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <h4 className="font-title text-title-md text-light-on-surface">
              Key Benchmarks &amp; Outcomes
            </h4>
            <ul className="flex flex-col gap-2">
              {project.highlights.map((item) => (
                <li
                  key={item}
                  className="font-body text-body-md text-light-on-surface-variant flex items-start gap-2.5"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-light-primary mt-2 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-3 text-light-on-surface-variant font-label text-label-sm">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              <span>{project.leads}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              <span>{project.demoSchedule}</span>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2 font-mono">
              <GitBranch className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              <span className="truncate">{project.repoSlug}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
