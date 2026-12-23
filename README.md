# Outflow Lens

Local-first personal expense, subscription, and life admin tracker built with React, TypeScript, and Tailwind CSS.

**Live app:** https://ksisodiya90.github.io/outflow-lens/

## Features

- **Shell**: Sidebar navigation with live item counts, `Ctrl+K` / `⌘K` workspace search, reminders drawer with unread badge, `Add new` chooser, local-first storage status, and today's date.
- **Dashboard**: Upcoming outflow card with date-range selector (`7d`, `30d`, `90d`, `This month`), three summary tiles (`Paid this month`, `Active subscriptions`, `Expiring in 30 days`), `Up next` tabbed list (`All`, `Payments`, `Life Admin`, `Reminders`, `Overdue`) with paging, monthly category donut chart, and the Monthly Estimate breakdown dialog.
- **Subscriptions & Life Admin**: Status-badged rows (`active`, `paused`, `overdue`, `expired`), consolidated filters (status, category, currency, search), full add/edit form, item detail drawer, payment recording with automatic cycle roll-forward, pause/resume (paused items excluded from monthly forecast), and delete confirmation.
- **Calendar**: Month grid and Agenda views with dynamically projected recurring occurrences and a day detail panel.
- **Analytics**: Date-range selector, monthly outflow trend chart, category spend distribution, and searchable/paginated payment history table.
- **Data Exchange**: Schema-validated JSON export & import (Merge or Replace with detailed validation messages), Items & Payments CSV export, and RFC 5545 `.ics` calendar export.
- **Look**: 7 theme finishes (`Porcelain`, `Alabaster`, `Glacier`, `Sage Linen`, `Graphite`, `Sandstone`, `High Contrast`), 12 accent colours, and full Light / Dark mode.

## Local Development

```bash
npm install
npm run dev
npm run build
```
