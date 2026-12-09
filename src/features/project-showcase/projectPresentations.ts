import type { Presentation, Project } from './presentation'

export const projectPresentations: Record<
  Exclude<Project['slug'], 'orbit-store'>,
  Presentation
> = {
  'tisheh-manager': {
    category: 'Enterprise product inspector',
    scope: 'Construction operations · Persian RTL',
    topics: [
      {
        title: 'Overview',
        caption: 'Construction operations',
        note: 'Tisheh Manager is a production application for construction operations. Its Persian interface brings sales, orders, warehouses and distribution into a single system.',
        visual: {
          kind: 'study',
          layout: 'operations',
          heading: 'Construction operations in one system',
          details: [
            {
              title: 'Sales & orders',
              text: 'Commercial activity and order management.',
            },
            {
              title: 'Warehouses',
              text: 'Inventory management across warehouse operations.',
            },
            {
              title: 'Distribution',
              text: 'Logistics and distribution within the same application.',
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
        caption: 'Orders and fulfillment',
        note: 'An order is one part of a larger operational workflow. The system also covers warehouse work and distribution.',
        visual: {
          kind: 'study',
          layout: 'operations',
          heading: 'Orders within the wider workflow',
          details: [
            { title: 'Sales', text: 'The commercial side of an order.' },
            {
              title: 'Warehouse operations',
              text: 'The inventory side of fulfillment.',
            },
            {
              title: 'Distribution',
              text: 'The logistics side of fulfillment.',
            },
          ],
          media: {
            src: null,
            alt: 'Order workflow in Tisheh Manager',
            caption: 'Order workflow and operational handoffs.',
            aspectRatio: 16 / 10,
            placeholderLabel: 'Workflow Screen Placeholder',
            placeholderType: 'diagram',
          },
        },
      },
      {
        title: 'Operations',
        caption: 'Warehouses and distribution',
        note: 'Warehouse and distribution work are part of the same operational scope as sales and orders.',
        visual: {
          kind: 'study',
          layout: 'operations',
          heading: 'Inventory and logistics',
          details: [
            {
              title: 'Warehouse management',
              text: 'Manage stock within the construction business.',
            },
            {
              title: 'Distribution',
              text: 'Support the movement of goods out of warehouses.',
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
        caption: 'Business management',
        note: 'The scope spans commercial and operational work. Sales and orders sit alongside inventory and logistics.',
        visual: {
          kind: 'study',
          layout: 'operations',
          heading: 'Commercial and operational scope',
          details: [
            { title: 'CRM scope', text: 'Sales and order management.' },
            {
              title: 'ERP scope',
              text: 'Warehouses, inventory and distribution.',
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
        note: 'The frontend work at Eskan Tisheh included migration from Blazor to React, reusable components and REST API integration.',
        visual: {
          kind: 'study',
          layout: 'operations',
          heading: 'A frontend for Persian operations',
          details: [
            {
              title: 'React migration',
              text: 'The frontend moved from Blazor to React.',
            },
            {
              title: 'Interface architecture',
              text: 'Reusable components and responsive layouts.',
            },
            {
              title: 'Data integration',
              text: 'REST APIs connect the interface to application data.',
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
    category: 'Interactive engineering inspector',
    scope: 'AI-assisted motion graphics production',
    topics: [
      {
        title: 'Overview',
        caption: 'Framework at a glance',
        note: 'Motion Agency brings multi-agent creative work and motion production into one framework. Structured handoffs connect the creative work to animation, rendering and QA.',
        visual: {
          kind: 'study',
          layout: 'flow',
          heading: 'From creative direction to rendered motion',
          details: [
            {
              title: 'Creative workflow',
              text: 'Agents develop the storyboard and Creative DNA.',
            },
            {
              title: 'Animation runtime',
              text: 'Structured handoffs carry direction into production.',
            },
            {
              title: 'Render & QA',
              text: 'The render application produces output for automated checks.',
            },
          ],
          media: {
            src: null,
            alt: 'Demonstration of Motion Agency’s production workflow',
            caption: 'End-to-end framework demo.',
            aspectRatio: 16 / 9,
            placeholderLabel: 'Framework Demo Placeholder',
            placeholderType: 'demo',
            format: 'video',
          },
        },
      },
      {
        title: 'Agent Architecture',
        caption: 'Creative collaboration',
        note: 'Storyboards and Creative DNA are part of the framework’s shared creative context. Structured handoffs give downstream stages a defined input.',
        visual: {
          kind: 'study',
          layout: 'flow',
          heading: 'How creative direction is handed off',
          details: [
            {
              title: 'Storyboard generation',
              text: 'Establish the sequence of the motion piece.',
            },
            {
              title: 'Creative DNA',
              text: 'Capture the creative direction used across the workflow.',
            },
            {
              title: 'Structured handoff',
              text: 'Pass creative decisions forward in a defined form.',
            },
          ],
          media: {
            src: null,
            alt: 'Detailed map of Motion Agency’s creative agents and handoffs',
            caption: 'Agent relationships and handoff boundaries.',
            aspectRatio: 16 / 9,
            placeholderLabel: 'Agent Map Placeholder',
            placeholderType: 'diagram',
          },
        },
      },
      {
        title: 'Production Pipeline',
        caption: 'Production stages',
        note: 'The pipeline connects storyboard generation and structured handoffs to production in the animation runtime, then rendering and automated QA.',
        visual: {
          kind: 'study',
          layout: 'flow',
          heading: 'A production pipeline with explicit handoffs',
          details: [
            {
              title: 'Define',
              text: 'Generate the storyboard and establish Creative DNA.',
            },
            {
              title: 'Produce',
              text: 'Carry the work into the unified animation runtime.',
            },
            { title: 'Review', text: 'Render the piece and run automated QA.' },
          ],
          media: {
            src: null,
            alt: 'Detailed diagram of Motion Agency’s production pipeline',
            caption: 'A closer look at pipeline stages and artifacts.',
            aspectRatio: 16 / 9,
            placeholderLabel: 'Pipeline Visualization Placeholder',
            placeholderType: 'diagram',
          },
        },
      },
      {
        title: 'Runtime',
        caption: 'Animation execution',
        note: 'The unified animation runtime sits between the structured creative handoff and the render application.',
        visual: {
          kind: 'study',
          layout: 'flow',
          heading: 'A shared runtime for animation',
          details: [
            {
              title: 'Input',
              text: 'Receive the structured production handoff.',
            },
            {
              title: 'Runtime',
              text: 'Run the animation in a unified environment.',
            },
            {
              title: 'Render application',
              text: 'Turn the animation into a reviewable output.',
            },
          ],
          media: {
            src: null,
            alt: 'Flow diagram showing the animation runtime and render application',
            caption: 'Runtime inputs and render boundaries.',
            aspectRatio: 16 / 9,
            placeholderLabel: 'Runtime Diagram Placeholder',
            placeholderType: 'diagram',
          },
        },
      },
      {
        title: 'Output System',
        caption: 'Rendered output and review',
        note: 'The output stage brings rendered motion and automated QA into the same production workflow.',
        visual: {
          kind: 'study',
          layout: 'flow',
          heading: 'Rendering and quality review',
          details: [
            {
              title: 'Render',
              text: 'Produce the motion piece in the render application.',
            },
            { title: 'Check', text: 'Run automated QA against the output.' },
          ],
          media: {
            src: null,
            alt: 'A rendered motion piece produced by Motion Agency',
            caption: 'Rendered motion sample.',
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
    category: 'Commerce showcase',
    scope: 'E-commerce · Catalog and price management',
    topics: [
      {
        title: 'Overview',
        caption: 'Commerce and catalog',
        note: 'The project combines an e-commerce storefront with catalog management and tools for auditing and comparing product prices.',
        visual: {
          kind: 'study',
          layout: 'commerce',
          heading: 'Storefront and catalog',
          details: [
            {
              title: 'Commerce',
              text: 'An online storefront for browsing products.',
            },
            {
              title: 'Catalog tools',
              text: 'Product management, price auditing and comparison.',
            },
          ],
          media: {
            src: null,
            alt: 'Jana Tahrir storefront brand artwork',
            caption: 'Brand artwork for the storefront.',
            aspectRatio: 4 / 3,
            placeholderLabel: 'Storefront Brand Placeholder',
            placeholderType: 'brand',
          },
        },
      },
      {
        title: 'Storefront',
        caption: 'Desktop storefront',
        note: 'This view focuses on the customer-facing storefront. Catalog and pricing tools support the commercial work behind it.',
        visual: {
          kind: 'study',
          layout: 'commerce',
          heading: 'The customer-facing catalog',
          details: [
            {
              title: 'Storefront',
              text: 'Browse the product catalog in the online store.',
            },
            {
              title: 'Catalog management',
              text: 'Maintain the products behind the storefront.',
            },
          ],
          media: {
            src: null,
            alt: 'Jana Tahrir desktop storefront',
            caption: 'Desktop storefront capture.',
            aspectRatio: 4 / 3,
            placeholderLabel: 'Storefront Placeholder',
            placeholderType: 'desktop',
          },
        },
      },
      {
        title: 'Product Presentation',
        caption: 'Catalog and pricing',
        note: 'The project scope includes product catalog management. Price auditing and comparison sit alongside it as management tools.',
        visual: {
          kind: 'study',
          layout: 'commerce',
          heading: 'Products and price information',
          details: [
            {
              title: 'Product catalog',
              text: 'Present products in the commerce interface.',
            },
            {
              title: 'Price comparison',
              text: 'Compare and audit product prices in dedicated tools.',
            },
          ],
          media: {
            src: null,
            alt: 'Product grid in the Jana Tahrir catalog',
            caption: 'Catalog view for reviewing product presentation.',
            aspectRatio: 4 / 3,
            placeholderLabel: 'Product Grid Placeholder',
            placeholderType: 'desktop',
          },
        },
      },
      {
        title: 'Responsive Experience',
        caption: 'Mobile storefront',
        note: 'A mobile storefront capture will show how the catalog is presented at a narrow width.',
        visual: {
          kind: 'study',
          layout: 'commerce',
          heading: 'The catalog at phone width',
          details: [
            {
              title: 'Mobile view',
              text: 'Compare this capture with the desktop view in Storefront once both are supplied.',
            },
          ],
          media: {
            src: null,
            alt: 'Jana Tahrir storefront on a narrow phone screen',
            caption: 'Mobile storefront capture.',
            aspectRatio: 9 / 16,
            placeholderLabel: 'Mobile Commerce Placeholder',
            placeholderType: 'mobile',
          },
        },
      },
      {
        title: 'Contribution',
        caption: 'Project scope',
        note: 'Specific responsibilities and individual deliverables await owner confirmation.',
        visual: {
          kind: 'study',
          layout: 'commerce',
          heading: 'Catalog and pricing work',
          details: [
            {
              title: 'Product catalog',
              text: 'The project includes catalog management.',
            },
            {
              title: 'Pricing tools',
              text: 'The project includes price auditing and comparison.',
            },
          ],
          media: {
            src: null,
            alt: 'A documented contribution to the Jana Tahrir project',
            caption: 'Contribution detail pending confirmation.',
            aspectRatio: 4 / 3,
            placeholderLabel: 'Contribution Detail Placeholder',
            placeholderType: 'diagram',
          },
        },
      },
    ],
  },
  'codex-cos-team': {
    topics: [
      {
        title: 'Overview',
        caption: 'Local MCP server',
        note: 'The server coordinates work through Chat On Steroids.',
        visual: {
          kind: 'brief',
          items: ['Coding tasks', 'Owner approvals', 'Independent reviews'],
        },
      },
    ],
  },
}
