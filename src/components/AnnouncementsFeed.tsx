import { FormEvent, useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  ArrowRight,
  Lock,
  Megaphone,
  MessagesSquare,
  QrCode,
  Send,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import type { ClubRoute } from '../data/campusData';

interface AnnouncementDoc {
  id: string;
  clubId: Exclude<ClubRoute, 'overview'>;
  title: string;
  body: string;
  type: 'notice' | 'qr-share' | 'chat';
  eventDate?: string;
  venue?: string;
  sessionCode?: string;
  sessionName?: string;
  authorUid: string;
  authorName: string;
  authorRole: 'organizer' | 'member';
  createdAt?: Timestamp | null;
}

interface AnnouncementsFeedProps {
  clubId: Exclude<ClubRoute, 'overview'>;
  heading?: string;
  subtitle?: string;
  onOpenSignIn: () => void;
  onOpenCheckIn: (sessionCode: string) => void;
}

function formatTime(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  const date = ts.toDate();
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AnnouncementsFeed({
  clubId,
  heading = 'Club Announcements & Discussion',
  subtitle = 'Event notices, organizer-shared QR attendance links, and member updates appear here live.',
  onOpenSignIn,
  onOpenCheckIn,
}: AnnouncementsFeedProps) {
  const { user, profile, isOrganizer, authReady } = useAuth();
  const [items, setItems] = useState<AnnouncementDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [postType, setPostType] = useState<'notice' | 'chat'>('notice');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [venue, setVenue] = useState('');
  const [sending, setSending] = useState(false);

  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid || !user?.emailVerified) {
      setItems([]);
      return;
    }

    setLoading(true);
    setErrorMsg('');
    const path = 'announcements';
    const q = query(
      collection(db, path),
      where('clubId', '==', clubId),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: AnnouncementDoc[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            clubId: data.clubId,
            title: String(data.title || ''),
            body: String(data.body || ''),
            type: data.type,
            eventDate: data.eventDate || '',
            venue: data.venue || '',
            sessionCode: data.sessionCode || '',
            sessionName: data.sessionName || '',
            authorUid: String(data.authorUid || ''),
            authorName: String(data.authorName || 'Member'),
            authorRole: data.authorRole === 'organizer' ? 'organizer' : 'member',
            createdAt: data.createdAt || null,
          };
        });
        docs.sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
          const tb = b.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
          return tb - ta;
        });
        setItems(docs);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        setErrorMsg('Could not load announcements right now.');
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, uid, user?.emailVerified, clubId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    const cleanBody = body.trim().slice(0, 1000);
    if (!cleanBody) return;

    const effectiveType: 'notice' | 'chat' = isOrganizer ? postType : 'chat';
    const cleanTitle =
      effectiveType === 'notice' ? title.trim().slice(0, 140) : '';

    if (effectiveType === 'notice' && cleanTitle.length < 2) {
      setErrorMsg('Please add a short title for the official announcement.');
      return;
    }

    setSending(true);
    setErrorMsg('');
    try {
      const payload: Record<string, unknown> = {
        clubId,
        title: cleanTitle,
        body: cleanBody,
        type: effectiveType,
        authorUid: user.uid,
        authorName: profile.name.slice(0, 100),
        authorRole: isOrganizer ? 'organizer' : 'member',
        createdAt: serverTimestamp(),
      };
      if (eventDate.trim()) payload.eventDate = eventDate.trim().slice(0, 60);
      if (venue.trim()) payload.venue = venue.trim().slice(0, 100);

      await addDoc(collection(db, 'announcements'), payload);
      setTitle('');
      setBody('');
      setEventDate('');
      setVenue('');
    } catch (err) {
      setErrorMsg('Could not publish message. Please try again.');
      handleFirestoreError(err, OperationType.CREATE, 'announcements');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    const path = `announcements/${id}`;
    try {
      await deleteDoc(doc(db, 'announcements', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  return (
    <section
      id="announcements"
      className="py-16 bg-light-surface-container-low border-t border-light-outline-variant scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8 flex flex-col gap-2">
          <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
            {heading}
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            {subtitle}
          </p>
        </div>

        {!authReady ? (
          <div className="p-8 rounded-xl bg-light-surface border border-light-outline-variant text-light-on-surface-variant font-body text-body-md">
            Loading announcements...
          </div>
        ) : !user ? (
          <div className="p-8 rounded-xl bg-light-surface border border-light-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-light-secondary-container text-light-primary shrink-0">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-title text-title-lg text-light-on-surface">
                  Sign in to view announcements and check-in links
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-xl">
                  Event announcements, shared QR attendance forms, and member discussions are
                  protected for signed-in CampusPulse members.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenSignIn}
              className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In with Google
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Feed list */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {loading ? (
                <div className="p-6 rounded-xl bg-light-surface border border-light-outline-variant text-light-on-surface-variant font-body text-body-md">
                  Fetching latest club updates...
                </div>
              ) : items.length === 0 ? (
                <div className="p-8 rounded-xl bg-light-surface border border-light-outline-variant text-center flex flex-col items-center gap-2">
                  <Megaphone className="w-6 h-6 text-light-primary" aria-hidden="true" />
                  <p className="font-title text-title-md text-light-on-surface">
                    No announcements yet
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {isOrganizer
                      ? 'Post the first update or share an attendance QR code from your Organizer Console.'
                      : 'Check back soon—organizers share updates and check-in QR codes right here.'}
                  </p>
                </div>
              ) : (
                items.map((item) => {
                  const canDelete = isOrganizer || item.authorUid === user.uid;
                  const checkInUrl = item.sessionCode
                    ? `${window.location.origin}/#checkin/${item.sessionCode}`
                    : '';

                  if (item.type === 'qr-share' && item.sessionCode) {
                    return (
                      <article
                        key={item.id}
                        className="p-6 rounded-xl bg-light-surface border border-light-primary/35 flex flex-col sm:flex-row gap-5 items-start"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenCheckIn(item.sessionCode!)}
                          className="p-3 rounded-lg bg-light-surface border border-light-outline-variant shrink-0 cursor-pointer hover:border-light-primary transition-colors"
                          title="Open attendance check-in form"
                        >
                          <QRCodeSVG
                            value={checkInUrl}
                            size={104}
                            fgColor="#1B1B24"
                            bgColor="#FFFFFF"
                            level="M"
                            aria-label={`Attendance QR for ${item.sessionName || item.title}`}
                          />
                        </button>

                        <div className="flex-1 min-w-0 flex flex-col gap-2">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-label text-label-sm text-light-primary">
                              Attendance QR · {item.authorName} · {formatTime(item.createdAt)}
                            </p>
                            {canDelete && (
                              <button
                                type="button"
                                aria-label="Delete announcement"
                                onClick={() => handleDelete(item.id)}
                                className="text-light-on-surface-variant hover:text-light-error cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>

                          <h3 className="font-title text-title-lg text-light-on-surface">
                            {item.sessionName || item.title || 'Event Check-In Open'}
                          </h3>
                          <p className="font-body text-body-md text-light-on-surface-variant">
                            {item.body}
                          </p>

                          <div className="pt-2 flex flex-wrap items-center gap-4">
                            <button
                              type="button"
                              onClick={() => onOpenCheckIn(item.sessionCode!)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-sm cursor-pointer whitespace-nowrap"
                            >
                              <QrCode className="w-4 h-4" aria-hidden="true" />
                              <span>Open Attendance Form</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                              {item.sessionCode}
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={item.id}
                      className={`p-5 rounded-xl border ${
                        item.type === 'notice'
                          ? 'bg-light-surface border-light-outline-variant'
                          : 'bg-light-surface/80 border-light-outline-variant/80'
                      } flex flex-col gap-2`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`font-label text-label-sm ${
                            item.authorRole === 'organizer'
                              ? 'text-light-primary'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {item.type === 'notice' ? 'Official Notice' : 'Discussion'} ·{' '}
                          {item.authorName}
                          {item.authorRole === 'organizer' ? ' (Organizer)' : ''} ·{' '}
                          <span className="font-mono tabular-nums">
                            {formatTime(item.createdAt)}
                          </span>
                        </p>
                        {canDelete && (
                          <button
                            type="button"
                            aria-label="Delete message"
                            onClick={() => handleDelete(item.id)}
                            className="text-light-on-surface-variant hover:text-light-error cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      {item.title && (
                        <h3 className="font-title text-title-md text-light-on-surface">
                          {item.title}
                        </h3>
                      )}

                      <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">
                        {item.body}
                      </p>

                      {(item.eventDate || item.venue) && (
                        <p className="pt-2 border-t border-light-outline-variant/60 font-label text-label-sm text-light-on-surface">
                          {[item.eventDate, item.venue].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </article>
                  );
                })
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-5 p-6 rounded-xl bg-light-surface border border-light-outline-variant flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
                <div className="flex items-center gap-2">
                  <MessagesSquare className="w-5 h-5 text-light-primary" aria-hidden="true" />
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {isOrganizer ? 'Post Update or Reply' : 'Post to Discussion'}
                  </h3>
                </div>

                {isOrganizer && (
                  <div className="flex items-center gap-1 p-1 bg-light-surface-container-low rounded-lg">
                    <button
                      type="button"
                      onClick={() => setPostType('notice')}
                      className={`px-2.5 py-1 rounded-md font-label text-label-sm cursor-pointer ${
                        postType === 'notice'
                          ? 'bg-light-surface text-light-primary shadow-sm'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      Notice
                    </button>
                    <button
                      type="button"
                      onClick={() => setPostType('chat')}
                      className={`px-2.5 py-1 rounded-md font-label text-label-sm cursor-pointer ${
                        postType === 'chat'
                          ? 'bg-light-surface text-light-primary shadow-sm'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      Reply
                    </button>
                  </div>
                )}
              </div>

              {isOrganizer && postType === 'notice' && (
                <>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Announcement Title
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={140}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Spring Kickoff Details"
                      className="w-full px-3.5 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md"
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Date (Optional)
                      </span>
                      <input
                        type="text"
                        maxLength={60}
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        placeholder="Mar 27 · 18:00"
                        className="w-full px-3 py-2 rounded-[8px] bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface">
                        Venue (Optional)
                      </span>
                      <input
                        type="text"
                        maxLength={100}
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                        placeholder="Founders Quad"
                        className="w-full px-3 py-2 rounded-[8px] bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md"
                      />
                    </label>
                  </div>
                </>
              )}

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">
                  Message
                </span>
                <textarea
                  required
                  rows={3}
                  maxLength={1000}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={
                    isOrganizer && postType === 'notice'
                      ? 'Share upcoming event details, schedule reminders, or room updates...'
                      : 'Ask a question or look for teammates...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md resize-y"
                />
              </label>

              {errorMsg && (
                <p role="alert" className="font-body text-body-md text-light-error">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-label text-label-sm cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>
                  {sending
                    ? 'Posting...'
                    : isOrganizer && postType === 'notice'
                      ? 'Publish Announcement'
                      : 'Post Reply'}
                </span>
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
