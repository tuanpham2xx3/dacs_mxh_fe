# Frontend Vietnamese And Taste-Skill UI Sync Plan

Date: 2026-06-10

## Design Read

Reading this as a Vietnamese social app redesign for student/demo users, with a premium dark social language, leaning toward Tailwind tokens and the existing React component tree.

## Taste-Skill Dials

- DESIGN_VARIANCE: 8
- MOTION_INTENSITY: 6
- VISUAL_DENSITY: 4

This follows the local `skills/taste-skill/SKILL.md` premium dark social direction: dark app background, elevated dark surfaces, clear borders, one accent system, creator/social UI cues, and restrained glass depth.

## Goals

1. Fix all visible Vietnamese copy that is corrupted, unaccented, or inconsistent.
2. Synchronize the main app UI to one premium dark social visual language.
3. Keep current routes, data shape, and mock mode behavior stable.
4. Fix known runtime risks found during review:
   - `FriendsUI` default tab and suggestions rendering.
   - Notification list/detail shape mismatch.
   - Backend media URL handling in mock mode.
5. Keep TypeScript, build, tests, and mock server passing.

## Visual System

Use one theme for the whole app:

- Background: `#050505`
- Surface: `#111111`
- Soft surface: `#18181b`
- Border: `#27272a`
- Primary text: `#ffffff`
- Muted text: `#a1a1aa`
- Accent: `#a855f7`
- Premium highlight: `#facc15`

UI rules:

- Radius system: mostly `rounded-xl` / `rounded-2xl`, avoid mixed random radii.
- Cards: dark surface, subtle border, no nested bright white panels.
- Buttons: primary uses violet/gold accent or strong light contrast; secondary uses dark surface with border.
- Inputs: dark surface, visible focus ring, readable placeholder.
- Text: correct Vietnamese accents in visible UI.
- Motion: keep existing interactions, avoid large new animation work in this pass.

## Implementation Steps

1. Add shared CSS tokens and reusable component classes in `src/index.css`.
2. Update major routed screens:
   - `LoginUI`
   - `SignUp`
   - `ForgottenUI`
   - `HomePageUI`
   - `ProfileUI`
3. Update core social surfaces:
   - `HeaderUI`
   - `FormCreatePostUI`
   - `SocialPost`
   - post subcomponents
4. Update side panels and workflows:
   - `FriendsUI`
   - `UserSearchUI`
   - `NotificationsUI`
   - `NotificationDetailUI`
   - `MessagesUI`
   - `ChatUI`
5. Update mock copy and service-facing messages where visible in UI.
6. Verify with:
   - `npm run typecheck`
   - `npm run build`
   - `CI=true npm test -- --watchAll=false --runInBand --silent`
   - HTTP smoke check for `http://localhost:3000` in mock mode.

## Out Of Scope

- Replacing the full icon library. Existing dependencies already include `react-icons` and `lucide-react`; this pass keeps them to avoid churn.
- Implementing real backend-only features such as production video signaling, persisted uploads, or real notification detail fetches.
- Changing route structure or auth flow beyond mock-safe frontend behavior.

## Acceptance Criteria

- No obvious mojibake Vietnamese remains in routed UI.
- Friends suggestions and notification detail do not crash in mock mode.
- App uses one coherent dark social theme across the main routes.
- Build and tests pass.
- A progress report is created in `docs/` after implementation.
