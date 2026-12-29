import { useState } from 'react';
import { Menu, QrCode, ShieldCheck, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { ClubRoute } from '../data/campusData';

interface NavItem {
  id: ClubRoute;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'ai-club', label: 'AI Club' },
  { id: 'comp-intel', label: 'Comp. Intelligence' },
  { id: 'cultural', label: 'Cultural Events' },
];

interface HeaderProps {
  activeRoute: ClubRoute;
  onNavigate: (route: ClubRoute) => void;
  onOpenAuth: (mode: 'signin' | 'profile') => void;
}

export function Header({ activeRoute, onNavigate, onOpenAuth }: HeaderProps) {
  const { user, profile, isOrganizer, authReady } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (route: ClubRoute) => {
    onNavigate(route);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayName = profile?.name?.split(' ')[0] || 'Account';

  return (
    <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleSelect('ai-club')}
          className="inline-flex items-center gap-2.5 text-light-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary text-light-on-primary shrink-0">
            <QrCode className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-title text-title-lg text-light-on-surface whitespace-nowrap shrink-0">
            CampusPulse
          </span>
        </button>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelect(item.id)}
                className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-primary rounded-sm ${
                  isActive
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {!authReady ? (
            <span className="hidden sm:inline-block w-24 h-9 rounded-md bg-light-surface-container-low" />
          ) : user ? (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth('profile');
              }}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-light-surface text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isOrganizer ? (
                <ShieldCheck className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              ) : (
                <UserIcon className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              )}
              <span className="max-w-[120px] truncate">{displayName}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth('signin');
              }}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-150 font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-light-outline-variant bg-light-surface px-4 py-4">
          <nav aria-label="Mobile" className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleSelect(item.id)}
                  className={`py-2.5 text-left font-label text-label-lg cursor-pointer ${
                    isActive
                      ? 'text-light-primary'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth(user ? 'profile' : 'signin');
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
            >
              <span>{user ? `${displayName} (${isOrganizer ? 'Organizer' : 'Member'})` : 'Sign In'}</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}

interface FooterProps {
  activeRoute: ClubRoute;
  onNavigate: (route: ClubRoute) => void;
}

export function Footer({ activeRoute, onNavigate }: FooterProps) {
  const handleSelect = (route: ClubRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-light-surface border-t border-light-outline-variant py-8">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleSelect('ai-club')}
          className="inline-flex items-center gap-2 text-light-on-surface cursor-pointer"
        >
          <QrCode className="w-4 h-4 text-light-primary" aria-hidden="true" />
          <span className="font-label text-label-lg">CampusPulse</span>
        </button>
        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center justify-center gap-5 text-light-on-surface-variant"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`font-label text-label-sm whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                activeRoute === item.id
                  ? 'text-light-primary'
                  : 'hover:text-light-primary'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </footer>
  );
}
