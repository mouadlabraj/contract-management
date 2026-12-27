# Frontend (React / Vite / CSS)

## Principle
Laravel serves a Blade page (`resources/views`). It passes data to the browser, then React builds the interface. Vite compiles the files.

## Pages (`01-projet-source/resources/js`)
| File | Page |
|---|---|
| `login.jsx` | Sign in |
| `contrats.jsx` | Dashboard: list, search, filters, documents |
| `contrat-create.jsx`, `contrat-edit.jsx` | Add and edit (shared form) |
| `approbations.jsx` | Manager decisions |
| `taches.jsx` | Task planner |
| `admin.jsx` | Users, types and clients |

## Shared parts (`shared/`)
- `AppShell`: menu and common layout.
- `ContractForm`: contract form.
- `i18n`: French, Arabic and English.
- `theme`: light and dark mode.
- `NotificationBell`: notifications.
- `ui`, `Controls`, `icons`, `fx`: visual components and effects.
- `mount`: starts React on each page.

## Talking to the backend
Forms send data to Laravel with a CSRF token. Documents and notifications use `fetch`. Styles are in `resources/css/app.css`.
