import { FormEvent, useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  Check,
  Copy,
  Download,
  Maximize2,
  QrCode,
  RefreshCw,
  Share2,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  db,
  emailToKey,
  handleFirestoreError,
} from '../lib/firebase';
import type { ClubRoute } from '../data/campusData';

interface QrSessionDoc {
  sessionCode: string;
  clubId: Exclude<ClubRoute, 'overview'>;
  sessionName: string;
  active: boolean;
  sharedInAnnouncements: boolean;
  createdBy: string;
  createdAt?: Timestamp | null;
}

interface AttendanceRow {
  uid: string;
  name: string;
  email: string;
  studentId: string;
  major: string;
  year: string;
  checkedInAt?: Timestamp | null;
}

interface OrganizerEntry {
  emailKey: string;
  email: string;
  clubScope: string;
}

interface OrganizerConsoleProps {
  clubId: Exclude<ClubRoute, 'overview'>;
  clubName: string;
  codePrefix: string;
  defaultSessionName: string;
}

function escapeCsvCell(value: string) {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatCheckInTime(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return '';
  return ts.toDate().toISOString();
}

function formatShortTime(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return '—';
  return ts.toDate().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function OrganizerConsole({
  clubId,
  clubName,
  codePrefix,
  defaultSessionName,
}: OrganizerConsoleProps) {
  const { user, profile, isOrganizer } = useAuth();

  const [sessions, setSessions] = useState<QrSessionDoc[]>([]);
  const [selectedCode, setSelectedCode] = useState<string>('');
  const [newSessionName, setNewSessionName] = useState(defaultSessionName);
  const [attendanceRows, setAttendanceRows] = useState<AttendanceRow[]>([]);
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  const [statusMessage, setStatusMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [projectorOpen, setProjectorOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [showAllowlist, setShowAllowlist] = useState(false);
  const [organizers, setOrganizers] = useState<OrganizerEntry[]>([]);
  const [newOrgEmail, setNewOrgEmail] = useState('');

  // Load club QR sessions (organizer-only)
  useEffect(() => {
    if (!isOrganizer || !user) return;
    const path = 'qrSessions';
    const q = query(collection(db, path), where('clubId', '==', clubId), limit(30));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: QrSessionDoc[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            sessionCode: String(data.sessionCode || d.id),
            clubId: data.clubId,
            sessionName: String(data.sessionName || ''),
            active: Boolean(data.active),
            sharedInAnnouncements: Boolean(data.sharedInAnnouncements),
            createdBy: String(data.createdBy || ''),
            createdAt: data.createdAt || null,
          };
        });
        list.sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() ?? 0;
          const tb = b.createdAt?.toMillis?.() ?? 0;
          return tb - ta;
        });
        setSessions(list);
        setSelectedCode((prev) => {
          if (prev && list.some((s) => s.sessionCode === prev)) return prev;
          return list[0]?.sessionCode || '';
        });
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, [isOrganizer, user, clubId]);

  // Live attendance rows for selected session (organizer-only PII)
  useEffect(() => {
    if (!isOrganizer || !user || !selectedCode) {
      setAttendanceRows([]);
      return;
    }
    setLoadingAttendance(true);
    const path = `qrSessions/${selectedCode}/attendance`;
    const q = query(collection(db, path), limit(250));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const rows: AttendanceRow[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            uid: String(data.uid || d.id),
            name: String(data.name || ''),
            email: String(data.email || ''),
            studentId: String(data.studentId || ''),
            major: String(data.major || ''),
            year: String(data.year || ''),
            checkedInAt: data.checkedInAt || null,
          };
        });
        rows.sort((a, b) => {
          const ta = a.checkedInAt?.toMillis?.() ?? 0;
          const tb = b.checkedInAt?.toMillis?.() ?? 0;
          return tb - ta;
        });
        setAttendanceRows(rows);
        setLoadingAttendance(false);
      },
      (err) => {
        setLoadingAttendance(false);
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, [isOrganizer, user, selectedCode]);

  // Load organizer allowlist when expanded
  useEffect(() => {
    if (!isOrganizer || !showAllowlist) return;
    const loadAllowlist = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'organizers'), limit(50)));
        setOrganizers(
          snap.docs.map((d) => ({
            emailKey: d.id,
            email: String(d.data().email || ''),
            clubScope: String(d.data().clubScope || 'all'),
          }))
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'organizers');
      }
    };
    void loadAllowlist();
  }, [isOrganizer, showAllowlist]);

  // Never render Organizer Console for unauthorized members
  if (!isOrganizer || !user) return null;

  const activeSession = sessions.find((s) => s.sessionCode === selectedCode) || null;
  const checkInUrl = activeSession
    ? `${window.location.origin}/#checkin/${activeSession.sessionCode}`
    : '';

  const handleCreateSession = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = newSessionName.trim().slice(0, 140);
    if (cleanName.length < 2) {
      setErrorMsg('Enter a session name of at least 2 characters.');
      return;
    }

    setBusy(true);
    setErrorMsg('');
    setStatusMessage('');
    const code = `${codePrefix}-${Math.floor(100 + Math.random() * 900)}`;
    const path = `qrSessions/${code}`;
    try {
      await setDoc(doc(db, 'qrSessions', code), {
        sessionCode: code,
        clubId,
        sessionName: cleanName,
        active: true,
        sharedInAnnouncements: false,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSelectedCode(code);
      setStatusMessage(`Created private QR session ${code}. Click "Share to Announcements" when ready for students.`);
    } catch (err) {
      setErrorMsg('Could not create QR session.');
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async () => {
    if (!activeSession) return;
    setBusy(true);
    setErrorMsg('');
    const path = `qrSessions/${activeSession.sessionCode}`;
    try {
      await updateDoc(doc(db, 'qrSessions', activeSession.sessionCode), {
        active: !activeSession.active,
        updatedAt: serverTimestamp(),
      });
      setStatusMessage(
        !activeSession.active
          ? `Session ${activeSession.sessionCode} reopened for check-ins.`
          : `Session ${activeSession.sessionCode} closed.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setBusy(false);
    }
  };

  const handleShareToAnnouncements = async () => {
    if (!activeSession || !profile) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await updateDoc(doc(db, 'qrSessions', activeSession.sessionCode), {
        sharedInAnnouncements: true,
        updatedAt: serverTimestamp(),
      });
      await addDoc(collection(db, 'announcements'), {
        clubId,
        title: `${activeSession.sessionName} · Check-In QR`,
        body: 'Scan this QR code or open the attendance form below. Complete your details to record attendance.',
        type: 'qr-share',
        sessionCode: activeSession.sessionCode,
        sessionName: activeSession.sessionName,
        authorUid: user.uid,
        authorName: profile.name.slice(0, 100),
        authorRole: 'organizer',
        createdAt: serverTimestamp(),
      });
      setStatusMessage(`Shared ${activeSession.sessionCode} to ${clubName} announcements.`);
    } catch (err) {
      setErrorMsg('Could not share QR code to announcements.');
      handleFirestoreError(err, OperationType.CREATE, 'announcements');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyLink = async () => {
    if (!checkInUrl) return;
    try {
      await navigator.clipboard.writeText(checkInUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleExportCsv = () => {
    if (!activeSession) return;
    const header = [
      'Name',
      'Email',
      'Student ID',
      'Major',
      'Year',
      'Session Code',
      'Session Name',
      'Checked In At',
    ];
    const lines = [
      header.join(','),
      ...attendanceRows.map((row) =>
        [
          row.name,
          row.email,
          row.studentId,
          row.major,
          row.year,
          activeSession.sessionCode,
          activeSession.sessionName,
          formatCheckInTime(row.checkedInAt),
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeSession.sessionCode.toLowerCase()}-attendance.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusMessage(
      `Exported ${activeSession.sessionCode.toLowerCase()}-attendance.csv (${attendanceRows.length} rows).`
    );
  };

  const handleAddOrganizer = async (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = newOrgEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Enter a valid Google email address for the organizer.');
      return;
    }
    const key = emailToKey(cleanEmail);
    setBusy(true);
    setErrorMsg('');
    try {
      await setDoc(doc(db, 'organizers', key), {
        emailKey: key,
        email: cleanEmail,
        clubScope: 'all',
        addedBy: user.uid,
        createdAt: serverTimestamp(),
      });
      setOrganizers((prev) =>
        prev.some((o) => o.emailKey === key)
          ? prev
          : [...prev, { emailKey: key, email: cleanEmail, clubScope: 'all' }]
      );
      setNewOrgEmail('');
      setStatusMessage(`Authorized ${cleanEmail} as a CampusPulse organizer.`);
    } catch (err) {
      setErrorMsg('Could not add organizer.');
      handleFirestoreError(err, OperationType.CREATE, `organizers/${key}`);
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveOrganizer = async (entry: OrganizerEntry) => {
    if (entry.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'organizers', entry.emailKey));
      setOrganizers((prev) => prev.filter((o) => o.emailKey !== entry.emailKey));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `organizers/${entry.emailKey}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      id="organizer-console"
      className="py-16 bg-light-background border-t border-light-outline-variant"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl flex flex-col gap-2">
            <p className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Authorized Organizer Only</span>
            </p>
            <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
              Organizer QR &amp; Attendance Console
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Private workspace for {clubName} leaders. Generate attendance QR codes, share them
              directly into club announcements, and export student submissions to CSV.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAllowlist((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low font-label text-label-sm cursor-pointer whitespace-nowrap self-start md:self-auto"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>{showAllowlist ? 'Hide Organizers' : 'Manage Organizers'}</span>
          </button>
        </div>

        {/* Optional Organizer Allowlist Manager */}
        {showAllowlist && (
          <div className="p-6 rounded-xl bg-light-surface border border-light-outline-variant flex flex-col gap-4">
            <h3 className="font-title text-title-md text-light-on-surface">
              Authorized Organizer Allowlist
            </h3>
            <form onSubmit={handleAddOrganizer} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={newOrgEmail}
                onChange={(e) => setNewOrgEmail(e.target.value)}
                placeholder="coleader@university.edu"
                className="flex-1 px-3.5 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md"
              />
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-label text-label-sm cursor-pointer whitespace-nowrap"
              >
                Authorize Email
              </button>
            </form>

            <div className="divide-y divide-light-outline-variant border-t border-light-outline-variant">
              <div className="py-2.5 flex items-center justify-between gap-2 font-body text-body-md">
                <span className="text-light-on-surface">{BOOTSTRAPPED_ADMIN_EMAIL}</span>
                <span className="font-label text-label-sm text-light-primary">Primary Admin</span>
              </div>
              {organizers
                .filter((o) => o.email.toLowerCase() !== BOOTSTRAPPED_ADMIN_EMAIL)
                .map((entry) => (
                  <div
                    key={entry.emailKey}
                    className="py-2.5 flex items-center justify-between gap-2 font-body text-body-md"
                  >
                    <span className="text-light-on-surface">{entry.email}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveOrganizer(entry)}
                      className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant hover:text-light-error cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Private QR Session Generator */}
          <div className="lg:col-span-5 p-6 rounded-xl bg-light-surface border border-light-outline-variant flex flex-col gap-5">
            <form onSubmit={handleCreateSession} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">
                  New Check-In Session Name
                </span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={140}
                  value={newSessionName}
                  onChange={(e) => setNewSessionName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-label text-label-sm cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Generate Private QR Code</span>
              </button>
            </form>

            {sessions.length > 0 && (
              <label className="flex flex-col gap-1 pt-4 border-t border-light-outline-variant">
                <span className="font-label text-label-sm text-light-on-surface">
                  Active Session
                </span>
                <select
                  value={selectedCode}
                  onChange={(e) => setSelectedCode(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface border border-light-outline-variant focus:border-light-primary focus:outline-none font-body text-body-md"
                >
                  {sessions.map((s) => (
                    <option key={s.sessionCode} value={s.sessionCode}>
                      {s.sessionCode} — {s.sessionName} ({s.active ? 'Open' : 'Closed'})
                    </option>
                  ))}
                </select>
              </label>
            )}

            {activeSession && (
              <div className="p-4 rounded-lg bg-light-surface-container-low flex flex-col items-center gap-4 text-center">
                <button
                  type="button"
                  onClick={() => setProjectorOpen(true)}
                  className="p-3 rounded-lg bg-light-surface border border-light-outline-variant cursor-pointer"
                  title="Expand QR for projection"
                >
                  <QRCodeSVG
                    value={checkInUrl}
                    size={148}
                    fgColor="#1B1B24"
                    bgColor="#FFFFFF"
                    level="M"
                  />
                  <span className="mt-2 inline-flex items-center gap-1 font-label text-label-sm text-light-primary">
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Project Fullscreen</span>
                  </span>
                </button>

                <div className="flex flex-col gap-1">
                  <p className="font-mono text-mono-md text-light-primary tabular-nums">
                    {activeSession.sessionCode}
                  </p>
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    {activeSession.active ? 'Accepting responses' : 'Closed'} ·{' '}
                    {activeSession.sharedInAnnouncements
                      ? 'Shared in announcements'
                      : 'Private (not yet shared)'}
                  </p>
                </div>

                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleShareToAnnouncements}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-label text-label-sm cursor-pointer whitespace-nowrap"
                  >
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                    <span>Share to Feed</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-light-surface text-light-primary border border-light-outline-variant hover:bg-light-surface-container-high font-label text-label-sm cursor-pointer whitespace-nowrap"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4 text-success" aria-hidden="true" />
                        <span>Copied Link</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Form Link</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleToggleActive}
                  className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                >
                  {activeSession.active ? 'Close session for check-ins' : 'Reopen session'}
                </button>
              </div>
            )}

            {errorMsg && (
              <p role="alert" className="font-body text-body-md text-light-error">
                {errorMsg}
              </p>
            )}
            {statusMessage && (
              <p role="status" className="font-body text-body-md text-success">
                {statusMessage}
              </p>
            )}
          </div>

          {/* Right: Submitted Attendance Roster & CSV Export */}
          <div className="lg:col-span-7 p-6 rounded-xl bg-light-surface border border-light-outline-variant flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-light-outline-variant">
              <div className="flex items-center gap-2.5">
                <QrCode className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    Attendance Submissions
                  </h3>
                  <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    {activeSession
                      ? `${activeSession.sessionCode} · ${attendanceRows.length} student records`
                      : 'Generate a session to collect attendance'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={!activeSession || attendanceRows.length === 0}
                onClick={handleExportCsv}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-light-surface text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low disabled:opacity-50 font-label text-label-sm cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Export CSV Attendance</span>
              </button>
            </div>

            {loadingAttendance ? (
              <p className="py-6 text-light-on-surface-variant font-body text-body-md">
                Loading attendance roster...
              </p>
            ) : attendanceRows.length === 0 ? (
              <div className="py-10 text-center flex flex-col items-center gap-1">
                <p className="font-title text-title-md text-light-on-surface">
                  No submissions yet
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Share the QR code in announcements so signed-in students can submit their
                  attendance form.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                      <th className="py-2 pr-3">Name</th>
                      <th className="py-2 pr-3">Student ID</th>
                      <th className="py-2 pr-3">Major / Year</th>
                      <th className="py-2 text-right">Checked In</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/60 font-body text-body-md">
                    {attendanceRows.map((row) => (
                      <tr key={row.uid} className="hover:bg-light-surface-container-low/60">
                        <td className="py-2.5 pr-3">
                          <div className="font-medium text-light-on-surface">{row.name}</div>
                          <div className="font-label text-label-sm text-light-on-surface-variant">
                            {row.email}
                          </div>
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-mono-md text-light-primary tabular-nums whitespace-nowrap">
                          {row.studentId}
                        </td>
                        <td className="py-2.5 pr-3 text-light-on-surface-variant whitespace-nowrap">
                          {row.major} · {row.year}
                        </td>
                        <td className="py-2.5 text-right font-mono text-label-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                          {formatShortTime(row.checkedInAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {projectorOpen && activeSession && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Projected Attendance QR Code"
          className="fixed inset-0 z-50 bg-light-on-background/70 flex items-center justify-center p-4"
          onClick={() => setProjectorOpen(false)}
        >
          <div
            className="bg-light-surface border border-light-outline-variant rounded-xl max-w-md w-full p-8 flex flex-col items-center gap-5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between gap-4">
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {activeSession.sessionCode}
              </span>
              <button
                type="button"
                aria-label="Close QR projection"
                onClick={() => setProjectorOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div>
              <h3 className="font-headline text-headline-md text-light-on-surface text-balance">
                {activeSession.sessionName}
              </h3>
              <p className="mt-1 font-body text-body-md text-light-on-surface-variant">
                Scan to open the attendance form
              </p>
            </div>
            <div className="p-5 rounded-xl bg-light-surface border border-light-outline-variant">
              <QRCodeSVG value={checkInUrl} size={240} fgColor="#1B1B24" bgColor="#FFFFFF" level="M" />
            </div>
            <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              {attendanceRows.length} checked in
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
