<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## CMS architecture
- Use TanStack Start file routes with public SSR and a client-only `_authenticated` gate for Supabase browser sessions; RLS enforces all data access.
- Keep CMS helpers under src/lib/cms and CMS UI under src/components/cms to separate editorial features from the public site.
- Store editorial roles only in protected user_roles, never profiles or editable metadata, to prevent escalation.
- Sanitize rich HTML before save and render; reject unsafe navigation URLs to prevent stored script execution.
- Keep visitor-facing pages under src/components/site with `ch-` classes and `.chatelet`-scoped tokens, so public design changes never restyle the admin.
- Public routes read content through getPublicSite (pages, settings, menus); room pages are `pages` rows with template `room`, so no content is hard-coded in components.
- Keep booking rules (dates, 30 % deposit, ledger, CSV) as pure functions in src/lib/booking/rules.ts, shared by site and admin, so money logic is tested once.
- Bookings and blocked dates are staff-only tables; the public site reads availability only through a server function that returns date ranges, so guest details never leave the server.
- Database triggers, not the UI, enforce the deposit split and reject overlapping stays or blocks, so no client can double-book a room.
