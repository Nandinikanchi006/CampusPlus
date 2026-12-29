import { FormEvent, useEffect, useState } from 'react';
import { LogOut, ShieldCheck, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ACADEMIC_YEARS, type AcademicYear } from '../lib/firebase';

interface AuthModalProps {
  open: boolean;
  mode: 'signin' | 'profile';
  onClose: () => void;
}

export function AuthModal({ open, mode, onClose }: AuthModalProps) {
  const {
    user,
    profile,
    isOrganizer,
    authError,
    clearAuthError,
    signInWithGoogle,
    signOutUser,
    saveProfile,
  } = useAuth();

  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [major, setMajor] = useState('');
  const [year, setYear] = useState<AcademicYear | ''>('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!open) return;
    setFeedback('');
    setLocalError('');
    clearAuthError();
    if (profile) {
      setName(profile.name);
      setStudentId(profile.studentId);
      setMajor(profile.major);
      setYear(profile.year);
    }
  }, [open, profile, clearAuthError]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    setLocalError('');
    try {
      await signInWithGoogle();
      if (mode === 'signin') {
        onClose();
      }
    } catch {
      // authError already set in context
    } finally {
      setSubmitting(false);
    }
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setFeedback('');
    setSubmitting(true);
    try {
      await saveProfile({ name, studentId, major, year });
      setFeedback('Profile saved. Your attendance forms will auto-fill these details.');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setSubmitting(true);
    try {
      await signOutUser();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const showProfileView = Boolean(user && profile);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={showProfileView ? 'Account Profile' : 'Sign In to CampusPulse'}
      className="fixed inset-0 z-50 bg-light-on-background/65 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-light-surface border border-light-outline-variant p-6 flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-light-outline-variant">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-secondary-container text-light-primary shrink-0">
              {showProfileView && isOrganizer ? (
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              ) : (
                <UserIcon className="w-5 h-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface leading-tight">
                {showProfileView ? 'My Profile' : 'Sign In to CampusPulse'}
              </h2>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                {showProfileView
                  ? `${isOrganizer ? 'Authorized Organizer' : 'Student Member'} · ${profile?.email}`
                  : 'Use your Google account to access clubs and announcements'}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close account dialog"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {!showProfileView ? (
          <div className="flex flex-col gap-4">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Student members can browse project showcases, read club announcements, check in via
              shared QR links, and post cultural event memories. Authorized organizers also unlock
              QR session generation and CSV attendance exports.
            </p>

            {(authError || localError) && (
              <p role="alert" className="font-body text-body-md text-light-error">
                {authError || localError}
              </p>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleLogin}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-label text-label-lg transition-colors duration-150 cursor-pointer"
            >
              <span>{submitting ? 'Signing in...' : 'Continue with Google'}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleProfileSave} className="flex flex-col gap-4">
            <div className="p-3 rounded-lg bg-light-surface-container-low font-body text-body-md text-light-on-surface-variant">
              {isOrganizer
                ? 'Your email is authorized as a Club Organizer. You can generate attendance QR codes, share them to announcements, export CSV rosters, and manage co-organizers.'
                : 'Signed in as a Student Member. Complete your academic details once so QR attendance check-in forms fill automatically.'}
            </div>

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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Student ID</span>
                <input
                  type="text"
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
                maxLength={80}
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="Computer Science"
                className="w-full px-3.5 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md"
              />
            </label>

            {localError && (
              <p role="alert" className="font-body text-body-md text-light-error">
                {localError}
              </p>
            )}
            {feedback && (
              <p role="status" className="font-body text-body-md text-success">
                {feedback}
              </p>
            )}

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                disabled={submitting}
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-light-outline-variant text-light-on-surface-variant hover:text-light-error hover:border-light-error font-label text-label-sm cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-label text-label-sm cursor-pointer whitespace-nowrap"
              >
                {submitting ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
