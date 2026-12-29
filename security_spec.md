# CampusPulse Security Specification

## 1. Data Invariants
- Only verified Google accounts in `/organizers/{emailKey}` (plus bootstrapped admin `kanchinandhini860@gmail.com`) can generate, edit, share, or delete `qrSessions`, post official `notice` or `qr-share` announcements, read attendance rosters, or manage the organizer allowlist.
- Student profile documents `/users/{uid}` contain NO role field; users cannot self-assign organizer privileges.
- `/users/{uid}` and `/qrSessions/{sessionCode}/attendance/{uid}` are PII-isolated: only the owning student or an authorized organizer may read an individual record, and only organizers may list all records.
- Every attendance check-in document ID must equal `request.auth.uid`, ensuring one submission per student per session, and requires the parent `qrSessions/{sessionCode}` document to exist with `active == true`.
- Every `qr-share` announcement must be created by an organizer and reference an existing `qrSessions/{sessionCode}`.
- All `createdAt`, `updatedAt`, and `checkedInAt` timestamps must match `request.time`.
- Cultural memories require verified sign-in to create, accept only `https://` or compact base64 `image/(jpeg|jpg|png|webp)` sources (<= 450,000 chars), and can only be deleted by their author or an organizer.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Self-assign organizer role on profile**: `{ uid: "u1", name: "Eve", email: "eve@uni.edu", role: "organizer" }` → Rejected by `hasOnly(...)` schema check.
2. **Spoofed organizer email without verification**: `auth.token = { email: "kanchinandhini860@gmail.com", email_verified: false }` → Rejected by `isVerifiedEmail()`.
3. **Member creates QR session**: `POST /qrSessions/CP-AI-999` as non-organizer → Rejected by `isOrganizer()`.
4. **Member posts `qr-share` announcement**: `{ clubId: "ai-club", type: "qr-share", authorRole: "member", sessionCode: "CP-AI-409" }` → Rejected by role/type gate.
5. **Member lists attendance roster (PII scrape)**: `LIST /qrSessions/CP-AI-409/attendance` as regular member → Rejected by `isOrganizer()`.
6. **Student checks in on behalf of another UID**: `CREATE /qrSessions/CP-AI-409/attendance/victimUid` as `attackerUid` → Rejected by `uid == request.auth.uid`.
7. **Duplicate or tampered attendance update**: `UPDATE /qrSessions/CP-AI-409/attendance/u1` → Rejected by `allow update: if false`.
8. **Check-in against inactive/nonexistent session**: `CREATE /qrSessions/FAKE/attendance/u1` → Rejected by `exists()` + `active == true` Master Gate.
9. **Client-forged timestamp**: `{ ..., checkedInAt: "2020-01-01T00:00:00Z" }` → Rejected by `checkedInAt == request.time`.
10. **ID poisoning with 1KB junk document ID**: `CREATE /culturalMemories/<1024 chars>` → Rejected by `isValidId()`.
11. **XSS URI in cultural memory photo**: `{ ..., imageSrc: "javascript:alert(1)" }` → Rejected by `isValidImageSrc()`.
12. **Shadow field on organizer allowlist delete**: Deleting bootstrapped admin `kanchinandhini860@gmail.com` → Rejected by protected key guard.
