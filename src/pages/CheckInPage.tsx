import { FormEvent, useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowLeft, CheckCircle2, Lock, QrCode } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  ACADEMIC_YEARS,
  OperationType,
  db,
  handleFirestoreError,
  type AcademicYear,
} from '../lib/firebase';

interface CheckInPageProps {
  sessionCode: string;
  onOpenSignIn: () => void;
  onBack: () => void;
}

interface SessionMeta {
  sessionCode: string;
  clubId: string;
  sessionName: string;
  active: boolean;
}

export function CheckInPage({ sessionCode, onOpenSignIn, onBack }: CheckInPageProps) {
  const { user, profile, authReady, saveProfile } = useAuth();

  const [session, setSession] = useState<SessionMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [submittedAt, setSubmittedAt] = useState('');
  const [loadError, setLoadError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [major, setMajor] = useState('');
  const [year, setYear] = useState<AcademicYear | ''>('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (profile) {
      setName((prev) => prev || profile.name);
      setEmail((prev) => prev || profile.email);
      setStudentId((prev) => prev || profile.studentId);
      setMajor((prev) => prev || profile.major);
      setYear((prev) => prev || profile.year);
    }
  }, [profile]);

  useEffect(() => {
    if (!authReady) return;
    if (!user || !user.emailVerified) {
      setLoading(false);
      return;
    }

    const loadSession = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const sSnap = await getDoc(doc(db, 'qrSessions', sessionCode));
        if (!sSnap.exists()) {
          setLoadError('This QR check-in session was not found or has been removed.');
          setSession(null);
          return;
        }
        const sData = sSnap.data();
        setSession({
          sessionCode: String(sData.sessionCode || sessionCode),
          clubId: String(sData.clubId || 'ai-club'),
          sessionName: String(sData.sessionName || 'CampusPulse Event'),
          active: Boolean(sData.active),
        });

        const aSnap = await getDoc(doc(db, 'qrSessions', sessionCode, 'attendance', user.uid));
        if (aSnap.exists()) {
          setAlreadySubmitted(true);
          const ts = aSnap.data().checkedInAt;
          if (ts && typeof ts.toDate === 'function') {
            setSubmittedAt(
              ts.toDate().toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            );
          }
        }
      } catch (err) {
        setLoadError('Unable to load check-in session.');
        handleFirestoreError(err, OperationType.GET, `qrSessions/${sessionCode}`);
      } finally {
        setLoading(false);
      }
    };

    void loadSession();
  }, [authReady, user, sessionCode]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !session) return;

    const cleanName = name.trim().slice(0, 100);
    const cleanEmail = email.trim().toLowerCase().slice(0, 160);
    const cleanStudentId = studentId.trim().slice(0, 40);
    const cleanMajor = major.trim().slice(0, 80);

    if (cleanName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid university email.');
      return;
    }
    if (cleanStudentId.length < 2) {
      setFormError('Please enter your student ID.');
      return;
    }
    if (cleanMajor.length < 2) {
      setFormError('Please enter your major or department.');
      return;
    }
    if (!year) {
      setFormError('Please select your academic year.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    const path = `qrSessions/${session.sessionCode}/attendance/${user.uid}`;
    try {
      await setDoc(doc(db, 'qrSessions', session.sessionCode, 'attendance', user.uid), {
        uid: user.uid,
        sessionCode: session.sessionCode,
        name: cleanName,
        email: cleanEmail,
        studentId: cleanStudentId,
        major: cleanMajor,
        year,
        checkedInAt: serverTimestamp(),
      });

      // Keep student profile synced for faster future check-ins
      await saveProfile({
        name: cleanName,
        studentId: cleanStudentId,
        major: cleanMajor,
        year,
      }).catch(() => {});

      setAlreadySubmitted(true);
      setSubmittedAt(
        new Date().toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setFormError('Could not submit attendance. Ensure the session is still open.');
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-12 lg:py-16 bg-light-background">
      <div className="max-w-xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant hover:text-light-primary self-start cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Announcements</span>
        </button>

        <div className="p-6 sm:p-8 rounded-xl bg-light-surface border border-light-outline-variant flex flex-col gap-6">
          <div className="flex items-start gap-3 pb-4 border-b border-light-outline-variant">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-secondary-container text-light-primary shrink-0">
              <QrCode className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-label-sm text-light-primary tabular-nums">
                {sessionCode}
              </p>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                {session ? session.sessionName : 'Event Attendance Check-In'}
              </h1>
            </div>
          </div>

          {!authReady || loading ? (
            <p className="font-body text-body-md text-light-on-surface-variant">
              Verifying session details...
            </p>
          ) : !user ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-light-surface-container-low">
                <Lock className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Sign in with your Google account to submit your attendance for this session.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSignIn}
                className="w-full py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg cursor-pointer"
              >
                Continue with Google
              </button>
            </div>
          ) : loadError ? (
            <p role="alert" className="font-body text-body-md text-light-error">
              {loadError}
            </p>
          ) : alreadySubmitted ? (
            <div
              role="status"
              className="p-5 rounded-lg bg-success-container text-on-success-container flex items-start gap-3"
            >
              <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <p className="font-title text-title-md">Attendance Recorded</p>
                <p className="font-body text-body-md">
                  You are checked in for {session?.sessionName}.
                  {submittedAt ? ` Recorded at ${submittedAt}.` : ''} Your entry is now available in
                  the organizer&apos;s CSV attendance sheet.
                </p>
              </div>
            </div>
          ) : !session?.active ? (
            <p className="p-4 rounded-lg bg-light-surface-container-low font-body text-body-md text-light-on-surface-variant">
              This attendance session has been closed by the organizer.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <p className="font-body text-body-md text-light-on-surface-variant">
                Confirm your details below. Submitting records your attendance directly into the
                organizer&apos;s CSV export.
              </p>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Full Name</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">
                  University Email
                </span>
                <input
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">Student ID</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={40}
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="CS-2026-0412"
                    className="w-full px-3.5 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-mono text-mono-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">Year</span>
                  <select
                    required
                    value={year}
                    onChange={(e) => setYear(e.target.value as AcademicYear | '')}
                    className="w-full px-3 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md"
                  >
                    <option value="">Select year</option>
                    {ACADEMIC_YEARS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">
                  Major / Department
                </span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  placeholder="Computer Science"
                  className="w-full px-3.5 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md"
                />
              </label>

              {formError && (
                <p role="alert" className="font-body text-body-md text-light-error">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-1 py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-label text-label-lg cursor-pointer"
              >
                {submitting ? 'Recording Attendance...' : 'Submit Attendance'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
