# Minor Module: Advanced Search

This module covers track discovery with filters, sorting, and pagination.

## Why this module matters
Music platforms need fast discovery. Users should be able to narrow results instead of scrolling through an unbounded list.

## Our solution
- The frontend search bar supports query-driven exploration.
- Search results are paginated to keep large lists manageable.
- Filtered sections and query DTOs keep the search logic explicit.
- The backend exposes list endpoints that accept pagination and filtering parameters.

## Where it is implemented
- `src/backend/src/common/pagination/`
- `src/backend/src/songs/dto/get-songs-query.dto.ts`
- `src/frontend/src/components/SearchBar/`
- `src/frontend/src/components/Pagination/`
- `src/frontend/src/hooks/useSongSearch.js`
- `src/frontend/src/pages/CollectionsPage/CollectionsPage.jsx`
- `src/frontend/src/pages/DiscoverPage/`
- `src/frontend/src/services/song.ts`

## Why it deserves 1 point
The search experience is practical and structured, with enough flexibility to support large catalog browsing.