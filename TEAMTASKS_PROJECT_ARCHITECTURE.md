# Team Tasks - Project Architecture

## 1. What this application does

Team Tasks is a manager-focused task dashboard. Each signed-in user owns a private collection of teams. A team contains tasks, and every task has a status, optional description, and optional due date. The application lets a manager:

- create, search, and delete their teams;
- create, edit, filter, and delete a team's tasks;
- track tasks by `Not Started`, `In Progress`, and `Completed` status;
- see overdue, due-today, and due-this-week work across all teams;
- generate a concise Gemini-powered summary for a team; and
- choose a persisted light or dark appearance.

The app is a single Next.js application: the React user interface and the server API run in the same project.

## 2. Technology stack

| Concern | Implementation |
| --- | --- |
| Framework | Next.js 16, App Router, React 19 |
| UI | Tailwind CSS utilities with component-scoped CSS modules |
| Authentication | NextAuth v4, Google OAuth and email/password credentials |
| Password storage | bcryptjs hashes (10 salt rounds) |
| Database | MongoDB |
| Database access | Prisma ORM |
| AI | Google Gemini (`gemini-2.5-flash`) via `@google/genai` |
| Client state | React hooks and browser `fetch`; there is no global state library |

## 3. High-level request flow

```text
Browser
  |
  |-- renders Next.js client pages and components
  |-- calls /api/* using fetch with the user's session cookie
  v
Next.js App Router
  |
  |-- UI pages: /, /auth/login, /auth/signup, /teams, /teams/[id], /work, /settings
  |-- route handlers: authentication, teams, tasks, work overview, AI generation
  v
NextAuth session check (on protected API calls)
  |
  v
Prisma
  |
  v
MongoDB

AI summaries additionally flow from /api/generate to Gemini after authentication and rate limiting.
```

## 4. Folder map

```text
src/
  app/                         # Next.js routes, layouts, global styles, API handlers
    api/                       # Server-side HTTP endpoints
    auth/login, auth/signup/   # Authentication pages
    teams/                     # Team directory and individual team board
    work/                      # Cross-team deadlines overview
    settings/                  # Theme setting UI and planned preferences
  components/                  # Shared UI building blocks and feature components
    auth/                      # Sign-in / sign-up panel and dither background
    dashboard/                 # Shared dashboard frame/header/work overview
    sections/                  # Landing-page sections
  lib/                         # Prisma client, Gemini wrapper, AI rate limiter
  utils/                       # Prompt, deadline, theme and work-grouping helpers
  constants/                   # Shared task status constants
prisma/schema.prisma           # MongoDB data models
public/                        # Logo and landing-page assets
tests/work-overview.test.mjs   # Deadline grouping tests
```

## 5. Application pages and user journey

### Public area

- `/` is the landing page. It explains the product and links users to authentication.
- `/auth/signup` registers an email/password account.
- `/auth/login` signs in with either credentials or Google.

### Authenticated workspace

The sidebar is shared by the workspace pages and contains links to Teams, Work, and Settings. On desktop it is a fixed-width column; on mobile it becomes a dialog-based navigation drawer.

1. **Teams (`/teams`)**
   - Fetches the current user's teams from `GET /api/teams`.
   - Shows paginated team cards, client-side search for the current page, task totals, and progress.
   - Creates teams using `POST /api/teams`; the create modal can include an initial task.
   - Deletes a team after confirmation using `DELETE /api/teams/[id]`.
   - Generates an AI summary by sending a locally-built description of that team's tasks to `POST /api/generate`.

2. **Team board (`/teams/[id]`)**
   - Loads one owned team and its tasks through `GET /api/teams/[id]`.
   - Groups tasks into three status sections: `Not Started`, `In Progress`, and `Completed`.
   - Supports text search, status filtering, collapsed status sections, and overdue indicators.
   - Adds a task with `POST /api/teams/[id]/tasks`.
   - Updates a task with `PUT /api/teams/[id]/tasks/[taskId]`.
   - Deletes a task with `DELETE /api/teams/[id]/tasks/[taskId]` after confirmation.
   - After a successful create, edit, or delete, the browser updates its local `team.tasks` state immediately instead of refetching the entire board.

3. **Work (`/work`)**
   - Calls `GET /api/work?today=YYYY-MM-DD` after the session is authenticated.
   - Combines unfinished, dated tasks from every team owned by the user.
   - Displays three groups: overdue, due today, and due before the end of the current week.
   - Refreshes manually, when the tab becomes visible, and if the local date changes.

4. **Settings (`/settings`)**
   - Currently provides the theme switch.
   - Profile, security, messaging, and regional preferences are present as UI placeholders, not implemented settings.

## 6. Authentication and access control

Authentication is configured in `src/app/api/auth/[...nextauth]/route.js`.

- **Google provider:** NextAuth handles OAuth. The sign-in callback requires Google to report a verified email.
- **Credentials provider:** `POST /api/register` normalizes the email, hashes the password with bcrypt, and creates a user. At sign-in, NextAuth retrieves that user and compares the submitted password with the stored hash.
- **Session strategy:** JWT sessions are used by NextAuth.
- **Client session access:** `SessionProviderWrapper` makes `useSession()` available to client components such as the sidebar and Work page.
- **Server authorization:** Every team, task, work, and AI API handler calls `getServerSession(authOptions)`. It then looks up the user by their session email.

### Ownership model

This is not a multi-member collaboration model. A `Team` belongs to one `User` via `userId`; API queries verify that relationship before reading or changing data. For example, the team detail endpoint queries by both the team id and the authenticated user's id. Task creation and deletion first verify the parent team belongs to that user.

## 7. Database model

The Prisma schema uses MongoDB ObjectIds. The main application entities are:

```text
User (1) ---- owns ----> (many) Team (1) ---- contains ----> (many) Task
```

### `User`

- Identity fields: `id`, `name`, `email`, `image`
- Credential field: `password` (hashed when using email/password)
- NextAuth relations: `accounts`, `sessions`

### `Team`

- `id`, `name`, `userId`, `createdAt`
- Has a `tasks` relation.

### `Task`

- `id`, `title`, `description`, `status`, `dueDate`, `assigneeId`, `teamId`
- The current UI does not expose assignee management; `assigneeId` is reserved data for a future feature.
- `teamId` relates the task to its parent team.

### NextAuth support models

`Account`, `Session`, and `VerificationToken` support the Prisma adapter used by NextAuth.

## 8. Server API reference

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/auth/[...nextauth]` | GET, POST | NextAuth authentication endpoints |
| `/api/register` | POST | Create a credentials account |
| `/api/teams` | GET, POST | List the user's paginated teams or create one, optionally with initial tasks |
| `/api/teams/[id]` | GET, DELETE | Read or delete an owned team |
| `/api/teams/[id]/tasks` | POST | Create a task in an owned team |
| `/api/teams/[id]/tasks/[taskId]` | PUT, DELETE | Update or delete a task in an owned team |
| `/api/work` | GET | Get active task count and deadline groups across owned teams |
| `/api/generate` | POST | Generate an authenticated, rate-limited Gemini summary |

All workspace endpoints return `401` for an absent session and generally return `404` when the user or owned resource cannot be found.

## 9. Task lifecycle and deadline rules

### Task statuses

The board recognizes exactly three UI statuses:

```text
Not Started -> In Progress -> Completed
```

The app does not enforce that sequence server-side; a manager can select any valid UI status while creating or editing a task.

### Due dates

- A due date is optional.
- The client sends it as `YYYY-MM-DD`.
- `parseDueDate` validates the calendar date and stores it at UTC midnight. This prevents a task from moving a calendar day due to timezone formatting.
- A task is overdue only when it has a due date earlier than the user's local date and its status is not `Completed`.
- The Work endpoint excludes completed tasks and groups the remaining dated tasks deterministically by date, title, and id.

## 10. AI summary flow

```text
User clicks AI summary on a team card
  -> Teams page builds a Markdown-oriented prompt from team name + every task
  -> POST /api/generate { prompt }
  -> server verifies session
  -> MongoDB-backed counter enforces 5 requests per user per minute
  -> Gemini 2.5 Flash generates the response
  -> SummaryModal renders the returned Markdown safely with ReactMarkdown
```

The prompt asks Gemini for progress, risks or blockers, and suggested next actions. Task descriptions and due dates are included when they exist. The modal shows a simple loading spinner while the request is in flight and allows the final response to be copied.

## 11. Theme and styling system

- Global visual tokens are defined in `src/app/theme.css` and used through Tailwind-oriented semantic classes such as `bg-canvas`, `bg-panel`, `text-ink`, and `border-line`.
- `ThemeProvider` sets `data-theme` on the document root, uses `localStorage` key `team-tasks-theme`, and defaults to the operating system preference when no saved choice exists.
- An inline script in the root layout applies the saved/preferred theme before React hydrates, reducing a light/dark flash.
- Component-specific layouts and animations use CSS modules, for example the dashboard, auth panel, summary modal, and sidebar account area.

## 12. Important implementation details

- **Prisma singleton:** `src/lib/prisma.js` reuses the Prisma client through `global` during development, avoiding excess database connections during hot reloads.
- **No global client store:** Individual pages own their data with React state. This keeps the current app simple but means there is no automatic cache synchronization between pages.
- **Responsive navigation:** The desktop sidebar is rendered from the same `Sidebar` component as the mobile drawer, so the available navigation remains consistent.
- **Confirmation dialogs:** Team deletion, task deletion, and sign-out use the shared `ConfirmModal` rather than browser-native confirmation dialogs.
- **Safe AI rendering:** The summary modal uses `ReactMarkdown` with raw HTML skipped and images disallowed.

## 13. Configuration required to run it

Create `.env.local` with values for:

```bash
DATABASE_URL="mongodb+srv://..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GEMINI_API_KEY="..."
```

Then install dependencies and start the app:

```bash
npm install
npm run prisma:generate
npm run dev
```

For a schema change, use `npm run prisma:push` after reviewing the effect on the MongoDB database.

## 14. Current boundaries and next architectural additions

- Teams are private to their owner; no team-member, invite, role, or assignment workflow is implemented yet.
- Settings beyond theme selection are UI placeholders.
- The client currently fetches data directly with `fetch`; a caching/data-fetching layer could be added if the workspace grows.
- More tests would be useful for route-handler authorization and task CRUD. Current automated coverage is focused on the Work deadline-grouping utility.

