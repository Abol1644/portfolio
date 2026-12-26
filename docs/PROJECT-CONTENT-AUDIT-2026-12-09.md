# Project content audit — 2026-12-09

## Evidence and boundaries

The Project Showcase copy was reviewed against the owner's GitHub repositories and the local Codex CoS Team checkout. It is an editorial summary of **documented capabilities**, not an assertion that every proposed product feature is deployed. The existing Home roster and four dedicated project routes remain unchanged.

| Portfolio entry | Inspected source                                                                                      | Editorial decision                                                                                                                                                                                                                                                   |
| --------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Orbit Store     | Owner's private `orbit-store` repo, `README.md` and `docs/ROADMAP.md`; existing Portfolio screenshots | Describe AI API / CS2 commerce as **in development**, show the implemented storefront, Auth and catalog foundation, and avoid claiming paid production flows.                                                                                                        |
| Tisheh Manager  | Owner's private `Tisheh-Manager` repo, `README.md` and `DOCUMENTION.md`                               | Highlight multi-shipment sales, warehouse operations, fleet/geofencing, RBAC, company selection and React frontend work. Avoid internal API endpoints, private data and unverified outcomes.                                                                         |
| Codex CoS Team  | Local `codex-cos-team/README.md` and `docs/architecture.md`                                           | Show the Python MCP server, scope approval, SQLite state, session/event monitoring and provisional independent review. The separate public `codex-cos-orchestrator` repository is an earlier related implementation, not evidence that the Team source is published. |
| Motion Agency   | [Public source](https://github.com/Abol1644/motion-agency), `README.md`                               | Describe three distinct AI sessions, manual handoffs, storyboard approval, local music analysis and code-authored browser animation/capture. Remove previous claims of fully automatic coordination and QA.                                                          |

## Media inventory and requests

- **Orbit Store Home gallery: complete for this pass.** Three approved existing previews were copied to `public/images/projects/orbit-store/` (1536×864 desktop, 540×1200 mobile, 1536×864 sign-in), with localized alt text. The dedicated page already uses the original full-resolution images.
- **Tisheh Manager: missing real UI.** The GitHub files named `screenshot-desktop.png` and `screenshot-mobile.png` show the company logo, not the application. Request **anonymized** desktop sales/cart, warehouse transfer, fleet/geofence and optional company/role-management screenshots. Detail-page media remain placeholders until publication rights are confirmed.
- **Motion Agency: missing sample output.** Request an approved storyboard example, a **redacted** audio timing report screenshot, a production handoff or browser animation screen and one licensed rendered example. The GitHub repository documents the workflow but does not provide a public finished video for this portfolio.
- **Codex CoS Team: no external screenshot required for the copy update.** The five-topic page uses textual workflow/architecture details. A sanitized MCP tool or review screenshot would improve the showcase later.

Do not upload credentials, customer records, unpublished financial figures or third-party media without permission. `src/features/project-showcase/projectPresentations.ts` contains the detail-page media slots. The two remaining empty Home image arrays are in `src/data/projects.ts`. All external claims and optional metrics require evidence before publication.

## Follow-up verification

Check the production export under `/portfolio/` for the newly filled Orbit Home carousel, including all three media URLs, `naturalWidth`, keyboard and touch interactions, Persian alt text and responsive sizing. Verify the four dedicated routes and English/Persian topics. The final owner review should focus on truthful project contributions, client approval for Tisheh imagery and the replacement of remaining real-media placeholders.
