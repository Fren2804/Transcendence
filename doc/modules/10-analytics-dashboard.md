# Minor Module: Analytics Dashboard

This module covers listening insights, monthly reports, and history-based statistics.

## Why this module matters
Beyond playback, users benefit from understanding their listening habits and how their activity evolves over time. Analytics provide meaningful insights into usage patterns.

## Our solution
- The backend tracks listening history and aggregates usage data.
- The frontend displays monthly reports with the most played song, artist, genre, and total plays.
- The analytics layer also supports data export and deletion flows where applicable.

## Where it is implemented
- `src/backend/src/analytics/`
- `src/backend/src/historials/`
- `src/backend/src/historialSongs/`
- `src/frontend/src/components/ReportMonthly/`
- `src/frontend/src/pages/HomePage.jsx`
- `src/frontend/src/services/analitics.ts`

## Why it deserves 1 point
It is a real dashboard built on persisted user activity, not a static chart mockup.