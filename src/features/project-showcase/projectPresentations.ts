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
            src: null,
            alt: 'Orders dashboard in Tisheh Manager',
            caption: 'Desktop view of order management.',
            aspectRatio: 16 / 10,
            placeholderLabel: 'Orders Dashboard Placeholder',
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
            src: null,
            alt: 'Order workflow in Tisheh Manager',
            caption: 'Multi-shipment cart and sales wizard.',
            aspectRatio: 16 / 10,
            placeholderLabel: 'Workflow Screen Placeholder',
            placeholderType: 'diagram',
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
            src: null,
            alt: 'Warehouse inventory view in Tisheh Manager',
            caption: 'Desktop view of warehouse operations.',
            aspectRatio: 16 / 10,
            placeholderLabel: 'Inventory Management Placeholder',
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
            src: null,
            alt: 'Diagram of Tisheh Manager’s business management scope',
            caption: 'Map of enterprise product areas.',
            aspectRatio: 16 / 10,
            placeholderLabel: 'ERP / CRM Scope Diagram Placeholder',
            placeholderType: 'diagram',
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
            src: null,
            alt: 'Frontend architecture for the Tisheh Manager application',
            caption: 'Frontend architecture and application boundaries.',
            aspectRatio: 16 / 10,
            placeholderLabel: 'Frontend Architecture Placeholder',
            placeholderType: 'diagram',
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
  janatahrir: {
    category: 'Commerce operations inspector',
    scope: 'Retail catalog · Python / Bale integration',
    topics: [
      {
        title: 'Overview',
        caption: 'Retail tooling and catalog',
        note: 'My documented work around Jana Tahrir includes product-price review and a Python Bale bot integrated with the store catalog. The bot helps customers discover products and lets administrators publish catalog posts to a channel.',
        visual: {
          kind: 'study',
          layout: 'commerce',
          heading: 'Store catalog, product discovery and publishing',
          details: [
            {
              title: 'Retail catalog',
              text: 'The existing store provides product details, prices and images.',
            },
            {
              title: 'Supporting tools',
              text: 'Product-price audits and a catalog-connected Bale bot.',
            },
          ],
          media: {
            src: null,
            alt: 'Jana Tahrir storefront brand artwork',
            caption: 'Jana Tahrir store identity (approved artwork pending).',
            aspectRatio: 4 / 3,
            placeholderLabel: 'Storefront Brand Placeholder',
            placeholderType: 'brand',
          },
        },
      },
      {
        title: 'Storefront',
        caption: 'Source of product data',
        note: 'The bot reads the existing store catalog through an authenticated integration. Its browsing and publishing flows depend on the catalog’s categories, brands, prices, discounts and image URLs. This showcase does not claim I built the original storefront.',
        visual: {
          kind: 'study',
          layout: 'commerce',
          heading: 'The store as a source of truth',
          details: [
            {
              title: 'Product source',
              text: 'Fetch names, prices, categories and product images.',
            },
            {
              title: 'Integration',
              text: 'Use the store API to power Bale discovery and posting.',
            },
          ],
          media: {
            src: null,
            alt: 'Jana Tahrir desktop storefront',
            caption: 'Existing store catalog (reference screenshot pending).',
            aspectRatio: 4 / 3,
            placeholderLabel: 'Storefront Placeholder',
            placeholderType: 'desktop',
          },
        },
      },
      {
        title: 'Product Discovery',
        caption: 'Bale catalog browsing',
        note: 'In Bale, visitors can browse by category or brand, search by name or product code, inspect discounts and select a product to receive a formatted message with its image and price.',
        visual: {
          kind: 'study',
          layout: 'commerce',
          heading: 'A searchable retail catalog inside Bale',
          details: [
            {
              title: 'Search and filters',
              text: 'Paginated categories, brands and discount views.',
            },
            {
              title: 'Product message',
              text: 'Image, title, price and catalog tags sent into the chat.',
            },
          ],
          media: {
            src: null,
            alt: 'Bale bot category and product browsing interface for Jana Tahrir',
            caption: 'Bale category browsing and product message.',
            aspectRatio: 4 / 3,
            placeholderLabel: 'Bale Product Browse Screenshot Needed',
            placeholderType: 'mobile',
          },
        },
      },
      {
        title: 'Scheduled Publishing',
        caption: 'Catalog-to-channel automation',
        note: 'An admin-controlled scheduler can select catalog products by category, brand, discount and image availability, then publish formatted posts to a configured Bale channel. Posting runs through explicit configuration and credentials.',
        visual: {
          kind: 'study',
          layout: 'commerce',
          heading: 'Product posts without repetitive copying',
          details: [
            {
              title: 'Selection rules',
              text: 'Choose products with filters, pagination and post-count limits.',
            },
            {
              title: 'Publishing',
              text: 'Send a product photo and caption or a text-only fallback.',
            },
          ],
          media: {
            src: null,
            alt: 'Jana Tahrir Bale channel with a scheduled product post',
            caption: 'Example scheduled Bale product post.',
            aspectRatio: 9 / 16,
            placeholderLabel: 'Bale Channel Post Screenshot Needed',
            placeholderType: 'mobile',
          },
        },
      },
      {
        title: 'Contribution',
        caption: 'Retail data and automation',
        note: 'The available code documents the Bale catalog bot and scheduled posting workflow. Separate pricing-review work is part of the project record; results and ownership of the original store frontend are not claimed here.',
        visual: {
          kind: 'study',
          layout: 'commerce',
          heading: 'Supporting day-to-day retail operations',
          details: [
            {
              title: 'Bale integration',
              text: 'Product search, category navigation and channel publishing.',
            },
            {
              title: 'Price review',
              text: 'Manual product matching and competitor price checks.',
            },
          ],
          media: {
            src: null,
            alt: 'Evidence of Jana Tahrir catalog integration and product-price review',
            caption: 'Code and review evidence (approved capture pending).',
            aspectRatio: 4 / 3,
            placeholderLabel: 'Contribution Detail Placeholder',
            placeholderType: 'diagram',
          },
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
