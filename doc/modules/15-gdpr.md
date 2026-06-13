# Minor Module: GDPR & Data Protection

This module covers the mechanisms required to comply with GDPR principles, including user consent, data deletion workflows, and privacy‑related UI elements.

## Why this module matters
User data must be handled according to GDPR principles, including consent, data export, deletion, retention policies, and transparency through privacy notices.

## Our solution
- Privacy‑related settings are exposed in the profile page and translation files.
- A `DeleteRequest` model supports account deletion workflows.
- The system is designed to support data export, secure deletion, and retention windows.
- Additional privacy pages (Privacy Policy, Terms of Service) are planned as part of the final compliance layer.

## Where it is implemented
- `src/backend/prisma/schema.prisma`
- `src/backend/src/core/`
- `src/backend/src/users/`
- `src/frontend/src/i18n/locales/`
- `src/frontend/src/pages/ProfilePage/ProfilePage.tsx`

## Why it deserves 1 point
The module establishes the core structures required for GDPR compliance, including deletion workflows and privacy‑related UI, with clear extension points for full data‑protection features.