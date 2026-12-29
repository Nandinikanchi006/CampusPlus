import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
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
import { Camera, ImagePlus, Trash2, Upload, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import { ResilientImage } from './ResilientImage';

interface MemoryDoc {
  id: string;
  eventTitle: string;
  eventDate: string;
  caption: string;
  imageSrc: string;
  authorUid: string;
  authorName: string;
  createdAt?: Timestamp | null;
}

interface CulturalMemoriesBoardProps {
  onOpenSignIn: () => void;
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxWidth = 880;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Image compression is not available in this browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        let quality = 0.72;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 420000 && quality > 0.35) {
          quality -= 0.12;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > 440000) {
          reject(new Error('Image is still too large after compression. Try a smaller photo or URL.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function CulturalMemoriesBoard({ onOpenSignIn }: CulturalMemoriesBoardProps) {
  const { user, profile, isOrganizer } = useAuth();
  const [memories, setMemories] = useState<MemoryDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadedDataUrl, setUploadedDataUrl] = useState('');
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const path = 'culturalMemories';
    const q = query(
      collection(db, path),
      where('visibility', '==', 'public'),
      limit(40)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: MemoryDoc[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            eventTitle: String(data.eventTitle || ''),
            eventDate: String(data.eventDate || ''),
            caption: String(data.caption || ''),
            imageSrc: String(data.imageSrc || ''),
            authorUid: String(data.authorUid || ''),
            authorName: String(data.authorName || 'Student'),
            createdAt: data.createdAt || null,
          };
        });
        list.sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
          const tb = b.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
          return tb - ta;
        });
        setMemories(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const handleOpenComposer = () => {
    if (!user) {
      onOpenSignIn();
      return;
    }
    setFormError('');
    setModalOpen(true);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    setFormError('');
    try {
      const compressed = await compressImageFile(file);
      setUploadedDataUrl(compressed);
      setImageUrl('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setCompressing(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    const cleanTitle = eventTitle.trim().slice(0, 120);
    const cleanDate = eventDate.trim().slice(0, 40);
    const cleanCaption = caption.trim().slice(0, 600);
    const finalSrc = uploadedDataUrl || imageUrl.trim();

    if (cleanTitle.length < 2) {
      setFormError('Enter the name of the cultural event.');
      return;
    }
    if (cleanDate.length < 2) {
      setFormError('Enter when the event took place.');
      return;
    }
    if (cleanCaption.length < 2) {
      setFormError('Add a short memory or caption.');
      return;
    }
    if (!finalSrc.startsWith('https://') && !finalSrc.startsWith('data:image/')) {
      setFormError('Upload a photo or paste a valid https:// image link.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await addDoc(collection(db, 'culturalMemories'), {
        eventTitle: cleanTitle,
        eventDate: cleanDate,
        caption: cleanCaption,
        imageSrc: finalSrc,
        visibility: 'public',
        authorUid: user.uid,
        authorName: profile.name.slice(0, 100),
        createdAt: serverTimestamp(),
      });
      setEventTitle('');
      setEventDate('');
      setCaption('');
      setImageUrl('');
      setUploadedDataUrl('');
      setModalOpen(false);
    } catch (err) {
      setFormError('Could not post your memory. Please try again.');
      handleFirestoreError(err, OperationType.CREATE, 'culturalMemories');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const path = `culturalMemories/${id}`;
    try {
      await deleteDoc(doc(db, 'culturalMemories', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const previewSrc = uploadedDataUrl || (imageUrl.trim().startsWith('https://') ? imageUrl.trim() : '');

  return (
    <section
      id="memories"
      className="py-16 bg-light-background border-t border-light-outline-variant"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl flex flex-col gap-2">
            <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
              Past Event Memories
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Highlights, backstage moments, and photos shared by students after each cultural
              showcase.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenComposer}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-sm cursor-pointer whitespace-nowrap self-start md:self-auto"
          >
            <ImagePlus className="w-4 h-4" aria-hidden="true" />
            <span>Share a Memory</span>
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 rounded-lg bg-light-surface border border-light-outline-variant"
              />
            ))}
          </div>
        ) : memories.length === 0 ? (
          <div className="p-10 rounded-xl bg-light-surface border border-light-outline-variant text-center flex flex-col items-center gap-3">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-light-secondary-container text-light-primary">
              <Camera className="w-6 h-6" aria-hidden="true" />
            </span>
            <h3 className="font-title text-title-lg text-light-on-surface">
              No memories posted yet
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              Be the first student to upload photos and share reflections from a past CampusPulse
              cultural event.
            </p>
            <button
              type="button"
              onClick={handleOpenComposer}
              className="mt-1 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-sm cursor-pointer"
            >
              {user ? 'Upload First Memory' : 'Sign In to Share a Memory'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {memories.map((memory) => {
              const canDelete = Boolean(user && (isOrganizer || memory.authorUid === user.uid));
              return (
                <article
                  key={memory.id}
                  className="h-full flex flex-col rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden"
                >
                  <ResilientImage
                    src={memory.imageSrc}
                    alt={`${memory.eventTitle} photo shared by ${memory.authorName}`}
                    className="w-full h-52 object-cover"
                    fallbackLabel={memory.eventTitle}
                  />
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <p className="font-mono text-label-sm text-light-primary">
                        {memory.eventDate}
                      </p>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {memory.eventTitle}
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {memory.caption}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                        Shared by {memory.authorName}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          aria-label="Delete memory"
                          onClick={() => handleDelete(memory.id)}
                          className="text-light-on-surface-variant hover:text-light-error cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Share a Memory Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Share a Cultural Event Memory"
          className="fixed inset-0 z-50 bg-light-on-background/65 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-light-surface border border-light-outline-variant p-6 flex flex-col gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Share a Cultural Memory
              </h3>
              <button
                type="button"
                aria-label="Close memory composer"
                onClick={() => setModalOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Event Name
                  </span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    placeholder="Unplugged Courtyard Night"
                    className="w-full px-3.5 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Event Date
                  </span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={40}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    placeholder="Feb 28, 2026"
                    className="w-full px-3.5 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">
                  Your Memory / Reflection
                </span>
                <textarea
                  required
                  rows={3}
                  minLength={2}
                  maxLength={600}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Share a favorite performance, group moment, or shoutout..."
                  className="w-full px-3.5 py-2.5 rounded-[8px] bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container focus:outline-none font-body text-body-md resize-y"
                />
              </label>

              <div className="flex flex-col gap-3 p-4 rounded-lg bg-light-surface-container-low">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Event Photo
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-light-surface text-light-primary border border-light-outline-variant hover:bg-light-surface-container-high font-label text-label-sm cursor-pointer">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{compressing ? 'Optimizing...' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>

                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    if (e.target.value.trim()) setUploadedDataUrl('');
                  }}
                  placeholder="Or paste an https:// photo URL"
                  className="w-full px-3.5 py-2 rounded-[8px] bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:outline-none font-body text-body-md"
                />

                {previewSrc && (
                  <img
                    src={previewSrc}
                    alt="Memory preview"
                    className="w-full h-40 object-cover rounded-lg border border-light-outline-variant"
                  />
                )}
              </div>

              {formError && (
                <p role="alert" className="font-body text-body-md text-light-error">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || compressing}
                className="w-full py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-label text-label-lg cursor-pointer"
              >
                {submitting ? 'Publishing Memory...' : 'Post Memory'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
