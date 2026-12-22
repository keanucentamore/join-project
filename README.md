# Join

Join is a Kanban project management tool. It is a group project from the frontend course at Developer Akademie, built after the Figma template of the course.

## Built with

- Angular 22 with standalone components
- TypeScript
- SCSS
- Supabase as database and for the login

## Getting started

You need [Node.js](https://nodejs.org) 24 in version 24.15 or newer. Angular 22 also runs on Node.js 22 from version 22.22.3 and on Node.js 26. npm comes with Node.js.

```bash
git clone https://github.com/keanucentamore/join-project.git
cd join-project
npm install
```

Before the first start, create the local config as described under [Supabase](#supabase). Without it the app does not build.

```bash
npm start
```

Then open `http://localhost:4200/`. The page reloads when a file changes.

| Command                  | What it does                                           |
| ------------------------ | ------------------------------------------------------ |
| `npm start`              | starts the development server                          |
| `npm run build`          | builds the app into `dist/`                            |
| `npx ng g c pages/board` | creates a component, here the page `board` in `pages/` |

## Project structure

```
src/
  styles.scss            only loads app/join_style
  environments/          Supabase config: the template and your local copy
  index.html             page title and favicon
  app/
    app.routes.ts        one route per page
    app.config.ts        providers for the whole app
    layout/              header and sidebar, visible on every page
    pages/               one component per route, for example pages/contacts/
    shared/
      components/        components used on more than one page
      guards/            auth.guard.ts, sends visitors without a login to the login page
      services/          supabase, auth, contact and task service
    interfaces/          one interface per file, for example contact.ts
    join_style/
      _index.scss        forwards the other partials
      _variables.scss    colors, sizes, breakpoint, shadows
      _fonts.scss        @font-face rules
      _standard.scss     reset and basic elements
      _components.scss   global classes such as .btn and .input
      fonts/             local font files (.woff2)
public/                  files served unchanged: favicon, assets/icons/, assets/images/
```

A folder is created together with its first file, so not all of them exist yet.

- A component that only one page uses lives in the folder of that page, for example `pages/board/board-column/`.
- Icons and images are referenced without `public/`: `src="assets/icons/add.svg"`.
- Components are named after the Angular CLI: file `board.ts` without a `.component` suffix, class `Board`, selector `app-board`.
- Services are named `name.service.ts` with the class `NameService`.

### Pages

| Route            | Folder                  |
| ---------------- | ----------------------- |
| `login`          | `pages/login/`          |
| `sign-up`        | `pages/sign-up/`        |
| `summary`        | `pages/summary/`        |
| `add-task`       | `pages/add-task/`       |
| `board`          | `pages/board/`          |
| `contacts`       | `pages/contacts/`       |
| `help`           | `pages/help/`           |
| `legal-notice`   | `pages/legal-notice/`   |
| `privacy-policy` | `pages/privacy-policy/` |

Only `login`, `sign-up`, `legal-notice` and `privacy-policy` open without a login. All other pages are protected by `authGuard`.

## Supabase

The app stores its data in a [Supabase](https://supabase.com) project that the whole team shares.

### Local config

The URL and the key of the project are not part of the repository. Everybody creates them once on their own machine:

1. Copy `src/environments/environment.example.ts` and name the copy `environment.ts`. It stays in the same folder.
2. Open our project in the Supabase dashboard and copy the project URL and the publishable key. Older projects call it the `anon` key.
3. Paste both into `environment.ts`:

```ts
export const environment = {
    supabaseUrl: 'https://your-project.supabase.co',
    supabaseKey: 'your-publishable-key',
};
```

Git ignores `environment.ts`, so the values never get into the repository. Never use the secret key (`secret` or `service_role`) in the app.

### Login

`AuthService` handles the login with Supabase Auth and holds the current user in the signal `user`.

- **Account:** sign up with name, email and password. The confirmation email is switched off in Supabase, so the account works at once.
- **Guest:** the guest login is an anonymous login of Supabase, so there is no guest password in the code. Every guest login creates a new anonymous user.

Tasks and contacts are loaded after the login and removed from the app after the logout.

### Access rules

Row Level Security is switched on for the tables `contacts` and `tasks`. The policies apply to the role `authenticated`, which includes guests:

| Table      | Read | Add | Change | Delete                           |
| ---------- | ---- | --- | ------ | -------------------------------- |
| `contacts` | yes  | yes | yes    | only contacts without an account |
| `tasks`    | yes  | yes | yes    | yes                              |

- Everybody who is logged in sees the same data.
- Without a login (role `anon`) there is no access to either table.
- Supabase reports no error when the policy blocks deleting a contact. It just deletes no row.

### Table `contacts`

| Column       | Type        | Content                                   |
| ------------ | ----------- | ----------------------------------------- |
| `id`         | int8        | primary key, set by the database          |
| `created_at` | timestamptz | set by the database                       |
| `name`       | text        | first and last name                       |
| `email`      | text        | email address                             |
| `phone`      | text        | phone number                              |
| `color`      | text        | hex color of the circle with the initials |
| `user_id`    | uuid        | account the contact belongs to, or null   |

- Realtime is switched on for the table, so that changes show up in the app at once.

## Team rules

### Branches and pull requests

- Nobody commits or pushes directly to `main`.
- Every Trello card gets its own branch, named `type/short-description`, for example `feat/contact-list`.
- A branch only gets into `main` through a pull request that a teammate has approved.

Start a new branch from the current `main`:

```bash
git checkout main
git pull
git branch feat/contact-list
git checkout feat/contact-list
```

Push it when the work is committed:

```bash
git push -u origin feat/contact-list
```

Then open the pull request on GitHub and ask a teammate for a review.

### Commits

- Commit small steps: one change per commit.
- Write the message in English as `type: short description`, for example `feat: add contact list`.

| Type       | Use it for                               |
| ---------- | ---------------------------------------- |
| `feat`     | a new function                           |
| `fix`      | a bug fix                                |
| `style`    | styling and formatting                   |
| `refactor` | restructured code that behaves as before |
| `docs`     | README and comments                      |
| `chore`    | setup, configuration and packages        |

### Code

- A function has one task and at most 14 lines.
- A file has at most 400 lines.
- Variables and functions are written in camelCase.
- Every class, method and function has a one-line JSDoc comment in English right above it (`/** ... */`) that says what it does.
- There is one blank line between two functions.
- Indentation is 4 spaces, as set in `.editorconfig`. Prettier formats with single quotes and a line width of 100; format before every commit.
- No `console.log` stays in the code, and the browser console shows no errors.
- API keys and passwords never go into the repository.

### Angular

- The decorator of a component lists its entries in this order: `imports`, `selector`, `styleUrl`, `templateUrl`.
- Dependencies are fetched with `inject()` as a field, not through the constructor. What is only used inside a class is `private`.
- State lives in signals (`signal`, `computed`).
- Templates use `@if`, `@for` and `@switch` and self-closing tags such as `<app-header />`.
- Only `SupabaseService` calls `createClient`. Components never talk to Supabase directly, only through services such as `ContactService`.
- After every Supabase call the `error` is checked, and a signal is only set on success.
- Table and column names are written in `snake_case`, the TypeScript interfaces in `camelCase`. The service converts between them.

### SCSS

- No nesting: every selector stands flat on its own. Child elements are selected with `>`, for example `.task-card > img`.
- Class names are written in kebab-case and start with the name of the component, for example `board-column` and `contact-list-item`. No BEM.
- Sections get a comment heading: `/* ---------- Columns ---------- */`.
- Media queries are collected at the end of each file under `/* ---------- Responsive ---------- */`.
- Colors, fonts and breakpoints only come from `_variables.scss`. Every component stylesheet starts with `@use '../../join_style/variables' as v;` (adjust the path to the depth).

### Shared files

`join_style/`, `interfaces/`, `app.routes.ts` and `shared/services/` are used by everybody. Changes there are agreed on in the team first.
