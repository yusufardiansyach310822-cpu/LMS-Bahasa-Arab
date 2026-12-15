# Security Specification — Baitul 'Arabiyyah MIMHa

## 1. Data Invariants & 3-Tier Access Control
1. **Mandatory Verified Google Auth Gate**: Unauthenticated users and unverified emails (`email_verified != true`) have zero read/write access to any LMS collection (`site`, `siswa`, `access_grants`, `user_profiles`).
2. **Tier 1 — Pemilik Penuh (`owner`)**: Bootstrapped verified email (`yusufardiansyach310822@gmail.com`) or an active `access_grants` entry with `role == 'owner'` and `status == 'active'`. Has full read/write/delete control over `site`, `siswa`, `access_grants`, and `user_profiles`.
3. **Tier 2 — Klien / Pengajar Berizin (`licensed`)**: Verified Google user with an active `access_grants` document keyed by normalized email (`email.lower().replace('[^a-z0-9]', '_')`) where `role == 'licensed'` and `status == 'active'`. Can read/write `site/config` and `siswa` records, but CANNOT create/modify/delete `access_grants` (cannot grant Gmail access to others) and CANNOT delete `site/config`.
4. **Tier 3 — Penjelajah Gratis (`free`)**: Any other verified Google user. Can `get` `/site/config` and `get` their own `/access_grants/{ownId}` and read/write only their own `/user_profiles/{uid}` (with no privilege fields), and has ZERO write access to `site/config`, ZERO read/write access to `siswa` (student PII), and ZERO write access to `access_grants`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/site/config`.
2. Unverified email (`email_verified: false`) claiming admin email attempting to write `/site/config` or `/access_grants/...`.
3. Free-tier user attempting `setDoc`/`updateDoc` on `/site/config` to inject a banner or modify mufrodat.
4. Free-tier user attempting `getDoc` or `list` on `/siswa` to scrape student NISN/names/grades (PII leak).
5. Free-tier user attempting to read another user's `/access_grants/{otherGrantId}` or `list` `/access_grants`.
6. Licensed-tier user attempting to create or update `/access_grants/{newId}` to resell or add another Gmail.
7. Licensed-tier user attempting to `deleteDoc` `/site/config`.
8. Any user attempting to include a ghost/shadow field (`isAdmin: true`, `role: 'owner'`) in `/user_profiles/{uid}`.
9. User attempting to spoof another UID (`uid: 'victim-uid'`) when creating `/user_profiles/{myUid}`.
10. Owner or licensed user creating `/siswa/{nisn}` with oversized `name` (> 120 chars) or non-matching path ID (`nisn != data.nisn`).
11. Owner creating `/access_grants/{grantId}` where `grantId` does not match `grantDocId(data.email)` or with invalid `role` (`'superhacker'`).
12. Creating `/user_profiles/{uid}` or `/access_grants/{grantId}` with forged past `createdAt` != `request.time`, or mutating `createdAt` on update.
