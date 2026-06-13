# Minor Module: Design System (UI library + component library)

This module covers the visual design system of the application, including reusable UI components, theming, and consistent styling across the frontend.

## Why this module matters
A consistent design system ensures visual coherence, reusable components, and predictable UI behavior across the application.

## Our solution
- The frontend uses MUI (@mui/material) with Emotion for styling.
- Global styles and theme tokens define colors, spacing, and responsive breakpoints.
- UI components are built using MUI primitives and custom styled wrappers.
- The structure supports extension through reusable components such as buttons, icons, and form fields.

## Where it is implemented
- `src/frontend/src/components/`
- `src/frontend/src/styles/`

## Why it deserves 1 point
The project uses a component‑driven design system with consistent theming and reusable UI elements across the frontend.