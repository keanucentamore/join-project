# Join

Join is a Kanban project management tool. It is a group project from the frontend course at Developer Akademie, built after the Figma template of the course.

## Built with

- Angular 22 with standalone components
- TypeScript
- SCSS

## Getting started

You need [Node.js](https://nodejs.org) 24 in version 24.15 or newer. Angular 22 also runs on Node.js 22 from version 22.22.3 and on Node.js 26. npm comes with Node.js.

```bash
git clone https://github.com/keanucentamore/join-project.git
cd join-project
npm install
npm start
```

Then open `http://localhost:4200/`. The page reloads when a file changes.

| Command                            | What it does                                            |
| ---------------------------------- | ------------------------------------------------------- |
| `npm start`                        | starts the development server                           |
| `npm run build`                    | builds the app into `dist/`                             |
| `npx ng g c contacts/contact-list` | creates a component, here `contact-list` in `contacts/` |

## Project structure

```
src/
  app/
    contacts/        contacts page and the components that only belong to it
    layout/          header, navigation and the frame around every page
    shared/          components used on more than one page
    interfaces/      data shapes, for example Contact
    services/        data access and shared state
    app.routes.ts    one route per page
    app.config.ts    providers for the whole app
  assets/fonts/      local font files
  styles/            SCSS partials: variables, fonts and mixins
  styles.scss        global styles
  index.html         page title and favicon
public/              files served unchanged: favicon, icons, images
```

A folder is created together with its first file, so not all of them exist yet. Every further page (summary, add task, board) gets its own folder next to `contacts/`.

File names follow the Angular CLI: lowercase with hyphens and without a `.component` suffix, for example `contact-list.ts`, `contact-list.html` and `contact-list.scss`.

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
- Every function has a JSDoc comment (`/** ... */`).
- There is one blank line between two functions.
- Indentation is 4 spaces, as set in `.editorconfig`.
- No `console.log` stays in the code, and the browser console shows no errors.
- API keys and passwords never go into the repository.
