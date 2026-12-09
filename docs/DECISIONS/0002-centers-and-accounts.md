# ADR-0002: Finding a Center, and Accounts Kept on the Device

**Status:** `NEEDS_REVIEW`. **Date:** 2026-12-09. Builds option A of the platform's decision M-03, which stays `NEEDS_APPROVAL` with the owner.

## Context

Each AZ-Learn center is its own organization with its own identity space: the same email at two centers is two unrelated accounts, and nothing on the platform links them. The app serves every center, so it must find the center before anyone signs in.

## Decision

1. **Find the center first.** Three ways, all through the platform's public lookup (`GET /api/v1/platform/public/centers?q=` and `/centers/{key}`): search by name in Arabic or English, type or paste the center's link or short code, or scan a QR code (expo-camera, QR only, the camera is not kept on and nothing is recorded). `center/link.ts` accepts only web addresses and slugs; a QR code holding a mail, phone or app link is refused.
2. **Sign in at that center** with a device session (platform ADR-0048). The MFA step mirrors the web. Forgotten password opens the center's own web page in an in-app browser.
3. **One account per person per center.** An account is `{centerId}:{userId}` with the center's public profile, the email and name, and the session id. Signing in again as the same person replaces the account; another person at the same center is another account; accounts at two centers are never merged.
4. **Storage.** Tokens go to the secure store (Keychain or Keystore, `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`, not in backups). The account list, without tokens, goes to MMKV. On the web preview tokens live in memory only.
5. **Switching.** Every center screen has the switch button in the center's band; the switch screen lists the accounts, marks the current one and those that must sign in again, adds a center, and removes one (which ends its session at the center when reachable, and forgets the token either way).
6. **A 401 affects one account.** The client for each account reports a refused token; only that account is marked, its token forgotten and its cached data dropped. The others keep working. A sign-out by the person is not shown as an "ended session".
7. **Sessions.** The account screen lists the person's sessions at that center (phones by model and platform, browsers by user agent), signs out any other one, or signs out everywhere (the others first, then this phone).

## Option B later

If the owner approves credential discovery, it becomes one more way to reach step 2: the platform returns the centers that accept the email and password, and the app signs in to each chosen center separately, producing the same accounts. Nothing stored on the device changes.

## Consequences

- No account data leaves a center; the platform lookup only serves what each center already publishes.
- A person who forgot their center's name needs its link or QR code. Centers should print the QR code of their address.
