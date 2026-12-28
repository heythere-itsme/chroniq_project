# Documentation Assets & Screenshot Capture Checklist

This folder holds README visual assets kept outside `public/` and `src/` so documentation media never bloats the Next.js app bundle.

## Included Assets
- `banner.svg` — Custom dark-mode hero banner (pure vector SVG, no external fonts or hotlinks).
- `login.png` — Live headless capture of `/login` (`1280×800`) showing the calm dot-matrix backdrop, 3D voxel desk-buddy mascot, and sign-in card.

## Authenticated Dashboard Views (Capture Checklist)
Authenticated routes redirect to `/login` without a session cookie, so capture these locally while signed into a clean **demo** account (never expose personal emails, real API keys, or private messages):

| Filename | Route / Tab | Viewport | Recommended Sample State |
| :--- | :--- | :--- | :--- |
| `overview.png` | `/u/home` or `/u/task` (`Overview` tab) | `1440×900` | 3–4 active tasks due today, right sidebar expanded with calendar dots & Focus Timer |
| `timeline-gantt.png` | `/u/task` (`Timeline` tab) | `1440×900` | 5–6 scheduled tasks across `Week` zoom with overlapping dates and 1 unscheduled row |
| `board.png` | `/u/task` (`Board` tab → `Columns` / `Gantt Board`) | `1440×900` | Tasks distributed across `Not Started`, `In Progress`, and `Completed` |
| `task-drawer.png` | `/u/task` (click any task row/card) | `1440×900` | Right-side edit drawer open over the task list showing dates, status, priority, and subtasks |
| `profile-settings.png` | `/u/setting` | `1280×800` | Symmetrical initials or demo avatar, monospace ID pill, preferences toggles, isolated Danger Zone |
| `chat-panel.png` | `/u/friends` | `1440×900` | Demo conversation showing markdown/code formatting, timestamps, and friend inbox |
| `mobile-view.png` | `/u/task` or `/u/home` | `390×844` | Mobile navigation header, stacked task cards, collapsible right-rail toggle |

Once saved into `docs/assets/`, uncomment the matching preview blocks in `README.md`.
