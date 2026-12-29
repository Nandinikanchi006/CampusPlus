import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { AuthModal } from './components/AuthModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer, Header } from './components/Layout';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import type { ClubRoute } from './data/campusData';
import { OperationType, db, handleFirestoreError } from './lib/firebase';
import { AIClubPage } from './pages/AIClubPage';
import { CheckInPage } from './pages/CheckInPage';
import { CompIntelPage } from './pages/CompIntelPage';
import { CulturalEventsPage } from './pages/CulturalEventsPage';
import { OverviewPage } from './pages/OverviewPage';

const PAGE_TITLES: Record<ClubRoute, string> = {
  overview: 'CampusPulse — Overview',
  'ai-club': 'CampusPulse — AI Club',
  'comp-intel': 'CampusPulse — Computational Intelligence',
  cultural: 'CampusPulse — Cultural Events',
};

function parseHash(hash: string): { route: ClubRoute | null; checkInCode: string | null } {
  const cleaned = hash.replace(/^#/, '');
  if (cleaned.startsWith('checkin/')) {
    const code = cleaned.slice('checkin/'.length).trim();
    if (/^[a-zA-Z0-9_-]{3,64}$/.test(code)) {
      return { route: null, checkInCode: code };
    }
  }
  if (
    cleaned === 'overview' ||
    cleaned === 'ai-club' ||
    cleaned === 'comp-intel' ||
    cleaned === 'cultural'
  ) {
    return { route: cleaned, checkInCode: null };
  }
  return { route: null, checkInCode: null };
}

function CampusPulseShell() {
  const { user, authReady } = useAuth();

  const [activeRoute, setActiveRoute] = useState<ClubRoute>(() => {
    const parsed = parseHash(window.location.hash);
    return parsed.route ?? 'ai-club';
  });
  const [checkInCode, setCheckInCode] = useState<string | null>(() => {
    return parseHash(window.location.hash).checkInCode;
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'profile'>('signin');
  const [rsvps, setRsvps] = useState<Record<string, boolean>>({});
  const [pendingScrollAnnouncements, setPendingScrollAnnouncements] = useState(false);

  useEffect(() => {
    if (checkInCode) {
      document.title = `CampusPulse — Check-In ${checkInCode}`;
    } else {
      document.title = PAGE_TITLES[activeRoute];
    }
  }, [activeRoute, checkInCode]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash(window.location.hash);
      if (parsed.checkInCode) {
        setCheckInCode(parsed.checkInCode);
      } else if (parsed.route) {
        setCheckInCode(null);
        setActiveRoute(parsed.route);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Load signed-in user's RSVPs from Firestore
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid || !user?.emailVerified) {
      setRsvps({});
      return;
    }
    const path = 'eventRsvps';
    const q = query(collection(db, path), where('uid', '==', uid), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: Record<string, boolean> = {};
        snapshot.docs.forEach((d) => {
          const eventId = d.data().eventId;
          if (typeof eventId === 'string') next[eventId] = true;
        });
        setRsvps(next);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, [authReady, uid, user?.emailVerified]);

  // Smooth scroll to announcements after route transition
  useEffect(() => {
    if (!pendingScrollAnnouncements || checkInCode) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById('announcements');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      setPendingScrollAnnouncements(false);
    }, 80);
    return () => window.clearTimeout(timer);
  }, [pendingScrollAnnouncements, activeRoute, checkInCode]);

  const handleNavigate = useCallback((route: ClubRoute) => {
    setCheckInCode(null);
    setActiveRoute(route);
    window.history.replaceState(null, '', `#${route}`);
  }, []);

  const handleOpenCheckIn = useCallback((code: string) => {
    setCheckInCode(code);
    window.history.replaceState(null, '', `#checkin/${code}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenAnnouncements = useCallback((clubId: Exclude<ClubRoute, 'overview'>) => {
    setCheckInCode(null);
    setActiveRoute(clubId);
    window.history.replaceState(null, '', `#${clubId}`);
    setPendingScrollAnnouncements(true);
  }, []);

  const handleOpenAuth = useCallback((mode: 'signin' | 'profile') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const handleToggleRsvp = useCallback(
    async (eventId: string, clubId: Exclude<ClubRoute, 'overview'>) => {
      if (!user || !user.emailVerified) {
        handleOpenAuth('signin');
        return;
      }
      if (clubId === 'cultural') return;

      const rsvpId = `${user.uid}_${eventId}`;
      const path = `eventRsvps/${rsvpId}`;
      const currentlyConfirmed = Boolean(rsvps[eventId]);
      try {
        if (currentlyConfirmed) {
          await deleteDoc(doc(db, 'eventRsvps', rsvpId));
        } else {
          await setDoc(doc(db, 'eventRsvps', rsvpId), {
            uid: user.uid,
            eventId,
            clubId,
            createdAt: serverTimestamp(),
          });
          // Direct students straight to announcements after RSVPing
          handleOpenAnnouncements(clubId);
        }
      } catch (err) {
        handleFirestoreError(
          err,
          currentlyConfirmed ? OperationType.DELETE : OperationType.CREATE,
          path
        );
      }
    },
    [user, rsvps, handleOpenAuth, handleOpenAnnouncements]
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      <Header
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        onOpenAuth={handleOpenAuth}
      />

      <main className="flex-1">
        {checkInCode ? (
          <CheckInPage
            sessionCode={checkInCode}
            onOpenSignIn={() => handleOpenAuth('signin')}
            onBack={() => handleOpenAnnouncements(activeRoute === 'overview' ? 'ai-club' : activeRoute)}
          />
        ) : activeRoute === 'overview' ? (
          <OverviewPage
            rsvps={rsvps}
            onToggleRsvp={handleToggleRsvp}
            onNavigate={handleNavigate}
            onOpenAnnouncements={handleOpenAnnouncements}
            onOpenSignIn={() => handleOpenAuth('signin')}
          />
        ) : activeRoute === 'ai-club' ? (
          <AIClubPage
            rsvps={rsvps}
            onToggleRsvp={handleToggleRsvp}
            onOpenSignIn={() => handleOpenAuth('signin')}
            onOpenCheckIn={handleOpenCheckIn}
            onOpenAnnouncements={handleOpenAnnouncements}
          />
        ) : activeRoute === 'comp-intel' ? (
          <CompIntelPage
            rsvps={rsvps}
            onToggleRsvp={handleToggleRsvp}
            onOpenSignIn={() => handleOpenAuth('signin')}
            onOpenCheckIn={handleOpenCheckIn}
            onOpenAnnouncements={handleOpenAnnouncements}
          />
        ) : (
          <CulturalEventsPage
            onOpenSignIn={() => handleOpenAuth('signin')}
            onOpenCheckIn={handleOpenCheckIn}
          />
        )}
      </main>

      <Footer activeRoute={activeRoute} onNavigate={handleNavigate} />

      <AuthModal
        open={authModalOpen}
        mode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CampusPulseShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
