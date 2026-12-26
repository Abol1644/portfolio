import { projects } from '@/data/projects'
import { cosDiagrams } from '@/data/cosDiagrams'
import { tishehImages } from '@/data/tishehImages'

import type { Presentation, Project } from './presentation'

export const projectPresentations: Record<
  Exclude<Project['slug'], 'orbit-store'>,
  Presentation
> = {
  'tisheh-manager': {
    category: 'Enterprise product inspector',
    scope: 'Construction materials CRM · React / TypeScript',
    topics: [
      {
        title: 'Overview',
        caption: 'Construction operations',
        note: 'Tisheh Manager is an RTL construction materials CRM. I worked on the React frontend, connecting sales, stock, distribution and management tools to a .NET REST API.',
        visual: {
          kind: 'study',
          layout: 'operations',
          heading: 'An operations workspace built for Persian teams',
          details: [
            {
              title: 'Sales & orders',
              text: 'Sales tabs, account selection and a multi-shipment cart.',
            },
            {
              title: 'Warehouses',
              text: 'Inbound receipts, stock and outbound transfers.',
            },
            {
              title: 'Distribution',
              text: 'Vehicle management, delivery costs and mapped geofences.',
            },
          ],
          media: {
            src: tishehImages.orders.src,
            alt: tishehImages.orders.alt,
            caption: 'Order book with sample data.',
            aspectRatio: 16 / 10,
            placeholderLabel: 'Image unavailable',
            placeholderType: 'desktop',
          },
        },
      },
      {
        title: 'Workflow',
        caption: 'Sales wizard and shipment cart',
        note: 'The sales interface uses desktop tabs and a step-based mobile flow. The cart handles multiple shipments, transport choices, discounts and order totals.',
        visual: {
          kind: 'study',
          layout: 'operations',
          heading: 'Sales, cart and fulfillment in one flow',
          details: [
            {
              title: 'Sales',
              text: 'Choose an account, category and products.',
            },
            {
              title: 'Warehouse operations',
              text: 'Assign goods to shipments and plan stock movements.',
            },
            {
              title: 'Distribution',
              text: 'Select transport options and calculate delivery costs.',
            },
          ],
          media: {
            src: tishehImages.sales.src,
            alt: tishehImages.sales.alt,
            caption: 'Sales and pricing with sample data.',
            aspectRatio: 16 / 10,
            placeholderLabel: 'Image unavailable',
            placeholderType: 'desktop',
          },
        },
      },
      {
        title: 'Operations',
        caption: 'Warehouses and distribution',
        note: 'Warehouse receipts and transfers share the system with fleet administration, vehicle costs and polygon-based geofencing on Leaflet maps.',
        visual: {
          kind: 'study',
          layout: 'operations',
          heading: 'Inventory, transfers and mapped delivery areas',
          details: [
            {
              title: 'Warehouse management',
              text: 'Warehouse records, stock receipts and transfers.',
            },
            {
              title: 'Distribution',
              text: 'Fleet management, fare configuration and geofences.',
            },
          ],
          media: {
            src: tishehImages.projectMap.src,
            alt: tishehImages.projectMap.alt,
            caption: 'Delivery location for a sample project.',
            aspectRatio: 16 / 10,
            placeholderLabel: 'Image unavailable',
            placeholderType: 'desktop',
          },
        },
      },
      {
        title: 'ERP / CRM Scope',
        caption: 'Business and access model',
        note: 'The application also supports company and financial-period selection, roles and permissions, management tools and a Persian Jalali calendar.',
        visual: {
          kind: 'study',
          layout: 'operations',
          heading: 'A multi-company, role-aware CRM',
          details: [
            {
              title: 'Sales domain',
              text: 'Orders, accounts, products and pricing.',
            },
            {
              title: 'Operational controls',
              text: 'Warehouses, fleet, work groups and role-based access.',
            },
          ],
          media: {
            src: tishehImages.warehouse.src,
            alt: tishehImages.warehouse.alt,
            caption: 'Sample receipts and Jalali date filter.',
            aspectRatio: 16 / 10,
            placeholderLabel: 'Image unavailable',
            placeholderType: 'desktop',
          },
        },
      },
      {
        title: 'Engineering',
        caption: 'Frontend implementation',
        note: 'My frontend work included a migration from Blazor to React, reusable interface components and integration with the existing .NET API. Business logic, state and API requests are separated into their own layers.',
        visual: {
          kind: 'study',
          layout: 'operations',
          heading: 'React architecture for a complex RTL product',
          details: [
            {
              title: 'React migration',
              text: 'A React 19 / Vite / TypeScript frontend replaced Blazor views.',
            },
            {
              title: 'Interface architecture',
              text: 'MUI, reusable elements and desktop/mobile workflows.',
            },
            {
              title: 'Data integration',
              text: 'Axios API modules, Zustand stores and isolated domain logic.',
            },
          ],
          media: {
            src: tishehImages.signIn.src,
            alt: tishehImages.signIn.alt,
            caption: 'Sign-in in dark and light modes.',
            aspectRatio: 16 / 10,
            placeholderLabel: 'Image unavailable',
            placeholderType: 'desktop',
          },
        },
      },
    ],
  },
  'motion-agency': {
    category: 'Creative workflow inspector',
    scope: 'Three-session workflow · Python audio analysis',
    topics: [
      {
        title: 'Overview',
        caption: 'A directed creative workflow',
        note: 'Motion Agency documents a process for producing code-authored motion graphics from a brief and an approved storyboard. Three separate AI sessions and a local Python music analysis script are connected through deliberate manual handoffs.',
        visual: {
          kind: 'study',
          layout: 'flow',
          heading: 'From brief to synchronized motion',
          details: [
            {
              title: 'Creative direction',
              text: 'Session 1 develops a concept and seeks storyboard approval.',
            },
            {
              title: 'Music and timing',
              text: 'Session 3 supplies audio; a local script estimates beats and onsets.',
            },
            {
              title: 'Motion production',
              text: 'Session 2 authors animation; local capture can produce a silent video.',
            },
          ],
          media: {
            src: null,
            alt: 'Approved storyboard and example code-authored motion production',
            caption:
              'Storyboard-to-motion example (pending an approved video).',
            aspectRatio: 16 / 9,
            placeholderLabel: 'Framework Demo Placeholder',
            placeholderType: 'demo',
            format: 'video',
          },
        },
      },
      {
        title: 'Creative Direction',
        caption: 'Brief and storyboard approval',
        note: 'A director session gathers the brief and assets, explores an idea and submits a storyboard for approval. Approval is an explicit gate; each later session receives the necessary context in a self-contained handoff.',
        visual: {
          kind: 'study',
          layout: 'flow',
          heading: 'A storyboard before any production',
          details: [
            {
              title: 'Brief',
              text: 'Collect the goals, assets and constraints.',
            },
            {
              title: 'Storyboard',
              text: 'Set the visual sequence and confirm the creative direction.',
            },
            {
              title: 'Approval',
              text: 'The owner signs off before the production prompt is prepared.',
            },
          ],
          media: {
            src: null,
            alt: 'Creative direction and storyboard approval steps',
            caption: 'Brief, concept, storyboard and approval handoff.',
            aspectRatio: 16 / 9,
            placeholderLabel: 'Agent Map Placeholder',
            placeholderType: 'diagram',
          },
        },
      },
      {
        title: 'Music Analysis',
        caption: 'Timing as production input',
        note: 'A separate music session provides an authorized track. The local analysis script estimates duration, tempo, beats, onsets and energy, then returns a report to the director. These estimates are reviewed by ear before timing animation cues.',
        visual: {
          kind: 'study',
          layout: 'flow',
          heading: 'Turn audio into an editable timing map',
          details: [
            {
              title: 'Select audio',
              text: 'Choose a permitted music track in a separate session.',
            },
            {
              title: 'Analyze',
              text: 'Python exports text and JSON timing reports with source hashes.',
            },
            {
              title: 'Review',
              text: 'Check the estimated cues before writing the production prompt.',
            },
          ],
          media: {
            src: null,
            alt: 'Music timing report with beats, onsets and energy measurements',
            caption: 'Local audio analysis report and timing cues.',
            aspectRatio: 16 / 9,
            placeholderLabel: 'Pipeline Visualization Placeholder',
            placeholderType: 'diagram',
          },
        },
      },
      {
        title: 'Production Handoff',
        caption: 'Code-authored animation',
        note: 'The director combines the approved storyboard with the analyzed timing into a self-contained prompt. The motion production session writes browser animation code; the workflow does not claim that sessions share state or run automatically.',
        visual: {
          kind: 'study',
          layout: 'flow',
          heading: 'From approved cues to browser animation',
          details: [
            {
              title: 'Input',
              text: 'Storyboard, timing report and authorized media.',
            },
            {
              title: 'Animation',
              text: 'Code-authored browser scenes with a controllable timeline.',
            },
            {
              title: 'Capture',
              text: 'Frame-by-frame capture is documented for local tools.',
            },
          ],
          media: {
            src: null,
            alt: 'Browser animation handoff and local frame capture workflow',
            caption: 'Production prompt, browser scene and local capture.',
            aspectRatio: 16 / 9,
            placeholderLabel: 'Runtime Diagram Placeholder',
            placeholderType: 'diagram',
          },
        },
      },
      {
        title: 'Delivery',
        caption: 'Video output and review',
        note: 'The documented capture path renders a silent MP4; adding an authorized soundtrack is a separate step. The output must be reviewed for timing, visual quality and audio rights, not presented as an automatically validated finished video.',
        visual: {
          kind: 'study',
          layout: 'flow',
          heading: 'A reviewable motion deliverable',
          details: [
            {
              title: 'Render',
              text: 'Capture browser frames and encode a silent MP4 locally.',
            },
            {
              title: 'Review',
              text: 'Check motion, music synchronization and permitted asset usage.',
            },
          ],
          media: {
            src: null,
            alt: 'A rendered motion piece produced by Motion Agency',
            caption: 'Approved rendered sample (not yet supplied).',
            aspectRatio: 16 / 9,
            placeholderLabel: 'Output Preview Placeholder',
            placeholderType: 'demo',
            format: 'video',
          },
        },
      },
    ],
  },
  'pishro-cafe': {
    category: 'Cafe operations',
    scope: 'Local ERP / POS',
    topics: [
      {
        diagram: projects.find((p) => p.slug === 'pishro-cafe')!.images[0],
        title: 'Overview',
        caption: 'Integrated cafe management',
        note: 'Staff devices connect to the local server to coordinate orders, preparation and checkout. Recipe costs are recalculated using average ingredient purchase costs.',
        visual: {
          kind: 'brief',
          items: ['Persian RTL interface', 'Local server', 'SQLite storage'],
        },
      },
      {
        diagram: projects.find((p) => p.slug === 'pishro-cafe')!.images[1],
        title: 'Order flow',
        caption: 'Point of sale',
        note: 'The POS lets staff select menu items and assemble orders.',
        visual: {
          kind: 'brief',
          items: ['Create order', 'Kitchen and bar', 'Settle payment'],
        },
      },
      {
        diagram: projects.find((p) => p.slug === 'pishro-cafe')!.images[2],
        title: 'Architecture',
        caption: 'Order management',
        note: 'Order management tracks status and supports filtering across cafe operations.',
        visual: {
          kind: 'brief',
          items: ['React / TypeScript', 'Node.js API', 'SQLite'],
        },
      },
    ],
  },
  'codex-cos-team': {
    category: 'Developer tooling inspector',
    scope: 'Local MCP server · Python / SQLite',
    topics: [
      {
        title: 'Overview',
        caption: 'Local MCP server',
        diagram: cosDiagrams.overview,
        note: 'Codex CoS Team is a local Python MCP bridge. It helps Codex supervise coding work executed in Chat On Steroids while keeping the human owner in control of task scope and destination.',
        visual: {
          kind: 'brief',
          items: [
            'Python MCP server over STDIO',
            'Chat On Steroids local control API',
            'Owner-approved task supervision',
          ],
        },
      },
      {
        title: 'Task Lifecycle',
        caption: 'Approval and scope',
        diagram: cosDiagrams.approval,
        note: 'Codex proposes an objective, affected paths and acceptance criteria. The selected CoS session and the approved scope are bound to a durable task record before dispatch.',
        visual: {
          kind: 'brief',
          items: [
            'Propose and select the session',
            'Approve a specific scope and destination',
            'Dispatch only within the recorded task',
          ],
        },
      },
      {
        title: 'Architecture',
        caption: 'MCP and persistence',
        diagram: cosDiagrams.architecture,
        note: 'The STDIO MCP adapter calls a typed workflow, which records task state in SQLite and communicates with CoS over its local control API.',
        visual: {
          kind: 'engineering',
          stack: ['Python', 'MCP', 'SQLite', 'HTTP / SSE'],
          highlights: [
            {
              title: 'Durable records',
              text: 'SQLite tracks approvals, session bindings, attempts and review evidence.',
            },
            {
              title: 'Local connection',
              text: 'A bounded API client connects to CoS on loopback.',
            },
          ],
        },
      },
      {
        title: 'Monitoring',
        caption: 'Execution and recovery',
        note: 'The bridge tracks exact dispatched messages and watches session events. Event cursor persistence and reconciliation help prevent duplicate sends when delivery is uncertain.',
        visual: {
          kind: 'brief',
          items: [
            'Stable dispatch identifiers',
            'SSE monitoring with a bounded fallback',
            'Recoverable event cursors and retry limits',
          ],
        },
      },
      {
        title: 'Review',
        caption: 'Evidence and trust',
        note: 'Worker reports are inputs, not proof of completion. The manager inspects the actual changes and checks acceptance evidence. The documented local-trusted mode does not authenticate the human owner.',
        visual: {
          kind: 'brief',
          items: [
            'Independent diff and test review',
            'Provisional evidence-based acceptance',
            'Optional signed owner approval',
          ],
        },
      },
    ],
  },
}
