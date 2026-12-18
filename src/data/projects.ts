export type Decision = { title: string; body: string; considered?: string[] };

export type Project = {
  slug: string;
  year: string;
  title: string;
  summary: string;
  metric: string;
  metricLabel: string;
  stack: string[];
  role: string;
  status: string;
  kpis: { value: string; label: string }[];
  overview: string;
  problem: string;
  constraints: string[];
  approach: string;
  decisions: Decision[];
  underTheHood: string;
  outcome: string;
  takeaways: string[];
};

export const projects: Project[] = [
  {
    slug: 'ledgerline',
    year: '2025',
    title: 'Ledgerline finance operations platform',
    summary:
      'A reconciliation and close platform for a finance team that had outgrown spreadsheets. Monthly close dropped from nine days to two.',
    metric: '70%',
    metricLabel: 'faster monthly close',
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Tailwind CSS'],
    role: 'Product design and full-stack build',
    status: 'Completed',
    kpis: [
      { value: '70%', label: 'Faster close cycle' },
      { value: '4', label: 'Systems reconciled in one place' },
      { value: '0', label: 'Spreadsheet handoffs left' },
    ],
    overview:
      'A finance team closed the books every month in a patchwork of spreadsheets, exports and email. We built one platform for reconciliation, approvals and reporting, with an audit trail that satisfies their accountants.',
    problem:
      'Close took nine days, most of it copying numbers between tools. Nobody could say which balance was authoritative, and every month ended with a scramble to find the one spreadsheet that disagreed.',
    constraints: [
      'Read-only access to four existing systems, no schema changes',
      'Role-based approvals for a team of eleven',
      'A complete audit trail, exportable for the accountants',
      'Works on the office network and from home',
    ],
    approach:
      'We mapped the close process first, then built the smallest platform that could own it: a reconciliation engine, an approval flow and a report builder. The old systems stayed exactly where they were and fed us data.',
    decisions: [
      {
        title: 'PostgreSQL over a document store',
        body: 'Financial records are relational and need real transactions. Strong constraints caught bad imports before they reached a report.',
        considered: ['MongoDB: flexible, but weak multi-row guarantees for money', 'SQLite: simple, but single-writer'],
      },
      {
        title: 'Server-rendered pages with islands',
        body: 'The dashboard is mostly tables and forms. Server rendering kept it fast on old office laptops, and only the reconciliation grid went interactive.',
        considered: ['A single-page app: more state to keep in sync', 'A desktop app: one more thing to install'],
      },
    ],
    underTheHood:
      'Imports run as background jobs with idempotent keys, so a retry never double-counts. Every mutation writes to an append-only ledger, and reports are read from that ledger, never from mutable tables. The platform runs as a container behind a reverse proxy with a nightly encrypted backup.',
    outcome:
      'The team closes in two days and spends the rest of the month on analysis. The audit export is now the accountant’s preferred format, and the spreadsheet archive has been retired.',
    takeaways: [
      'Map the process before choosing the database',
      'An append-only ledger is a feature, not an implementation detail',
      'Idempotency is the cheapest insurance in data pipelines',
    ],
  },
  {
    slug: 'relay-rooms',
    year: '2024',
    title: 'Relay Rooms real-time collaboration',
    summary:
      'Live co-editing and calls for distributed product teams. Sub-100 ms updates with offline recovery.',
    metric: '90 ms',
    metricLabel: 'median update latency',
    stack: ['React', 'TypeScript', 'Node.js', 'WebRTC', 'Redis', 'PostgreSQL'],
    role: 'Architecture and full-stack build',
    status: 'Completed',
    kpis: [
      { value: '90 ms', label: 'Median update latency' },
      { value: '12k', label: 'Concurrent rooms supported' },
      { value: '99.95%', label: 'Uptime after launch' },
    ],
    overview:
      'Relay Rooms gives product teams one shared room for documents, whiteboards and calls. We built the real-time core and the presence layer that lets dozens of people work in the same room without stepping on each other.',
    problem:
      'The team had live calls and static docs in separate tools. Edits collided, presence was guesswork, and anything that went offline lost work.',
    constraints: [
      'Updates visible in under 150 ms across continents',
      'No lost edits when a client disconnects',
      'Calls with up to 25 participants',
      'A single region for data residency',
    ],
    approach:
      'We used conflict-free replicated data types for the document state, a WebSocket fan-out layer for presence, and WebRTC for calls. Every room is an actor that owns its state and journals changes.',
    decisions: [
      {
        title: 'CRDTs over operational transform',
        body: 'CRDTs tolerate offline edits and peer ordering without a central transform server. The memory cost was acceptable at document sizes we measured.',
        considered: ['OT: lower memory, much harder to make offline-safe'],
      },
      {
        title: 'Redis streams between nodes',
        body: 'WebSocket servers stay stateless and subscribe to the room stream. Scaling out is a new node, not a migration.',
        considered: ['Direct peer sockets: fewer moving parts, no fan-out control'],
      },
    ],
    underTheHood:
      'Each room is an actor with an append-only journal in PostgreSQL and a hot copy in memory. Presence is ephemeral and lives only in Redis. Media never touches our servers; WebRTC negotiates peer-to-peer with a TURN fallback for stubborn networks.',
    outcome:
      'Teams consolidated two tools into one, and support tickets about lost edits went to zero. Median latency measured at 90 ms across Europe and North America.',
    takeaways: [
      'Choose the consistency model before the framework',
      'Presence should be ephemeral by design',
      'Measure latency at the user, not at the server',
    ],
  },
  {
    slug: 'fieldnote',
    year: '2023',
    title: 'Fieldnote inspections for mobile teams',
    summary:
      'Offline-first inspection app for utility crews. Photos, forms and sync that survive a dead zone.',
    metric: '3×',
    metricLabel: 'inspections per day',
    stack: ['React Native', 'Expo', 'SQLite', 'Supabase', 'TypeScript'],
    role: 'Mobile and backend build',
    status: 'Completed',
    kpis: [
      { value: '3×', label: 'Inspections per crew day' },
      { value: '100%', label: 'Offline capture coverage' },
      { value: '8 s', label: 'Median sync after reconnect' },
    ],
    overview:
      'Utility inspectors worked in basements and fields with no signal, then typed everything up at night. Fieldnote lets them capture photos, readings and signatures on site, and syncs quietly when a connection returns.',
    problem:
      'Paper forms were double-entered, photos were lost, and inspection reports arrived days late. Any app that needed a connection was useless in the places the work happens.',
    constraints: [
      'Full functionality with no connection for hours',
      'Photo-heavy records on mid-range Android phones',
      'Conflicts resolved without losing an inspector’s work',
      'Manager review and export on the web',
    ],
    approach:
      'Offline first: SQLite on the device is the source of truth, changes queue in an outbox, and a conflict policy favors the inspector with a manual resolution screen for the rare clash.',
    decisions: [
      {
        title: 'SQLite on device, not a cache',
        body: 'The device database owns the record until sync. The app never blocks on the network.',
        considered: ['A cache-first approach: simpler, but lost work on eviction'],
      },
      {
        title: 'Compressed photos at capture',
        body: 'Photos are downscaled and stripped before they hit the outbox, which kept sync small on a phone connection.',
        considered: ['Original uploads: better evidence, far slower sync'],
      },
    ],
    underTheHood:
      'The outbox is an ordered log of mutations with client-generated IDs, so replay is safe. Supabase row-level security keeps each crew to its own records. The web dashboard handles review, signatures and PDF export.',
    outcome:
      'Crews finished three times more inspections per day, and reports reach managers the same day instead of the next week.',
    takeaways: [
      'Offline-first is a product decision, not a library',
      'Conflict policy must be visible to the people it affects',
      'Compress at the edge of the device, not the server',
    ],
  },
  {
    slug: 'quarry-cms',
    year: '2022',
    title: 'Quarry content system',
    summary:
      'A content platform for a publisher with 40k articles. Static output, instant search and an editor people like.',
    metric: '40k',
    metricLabel: 'articles migrated',
    stack: ['Astro', 'Tailwind CSS', 'SQLite', 'TypeScript', 'Cloudflare Pages'],
    role: 'Full-stack build',
    status: 'Completed',
    kpis: [
      { value: '40k', label: 'Articles migrated' },
      { value: '98', label: 'Lighthouse performance' },
      { value: '<50 ms', label: 'Search response' },
    ],
    overview:
      'A publisher needed to leave a decaying CMS without losing twenty years of archives. Quarry keeps the editor simple, builds the site statically, and serves search from a prebuilt index.',
    problem:
      'The old CMS was slow, expensive and impossible to extend. Editors distrusted the preview, and the archive loaded like it was on dial-up.',
    constraints: [
      'Forty thousand articles, with redirects',
      'Editors need previews they trust',
      'Fast search without a search cluster',
      'Hosting cost under a modest budget',
    ],
    approach:
      'A small editor app writes to SQLite, and a build pipeline renders Astro pages. Search indexes are generated at build time and loaded on demand, so there is no server to keep warm.',
    decisions: [
      {
        title: 'Static output over a runtime',
        body: 'The archive changes daily, not by the second. Static pages removed a whole class of outages and cost.',
        considered: ['A Node server: instant publish, permanent ops', 'A hosted CMS: fast to start, hard to extend'],
      },
      {
        title: 'A prebuilt search index',
        body: 'A compact inverted index with lazy loading answers in milliseconds without a cluster.',
        considered: ['Algolia: excellent, but a recurring bill', 'Postgres full-text: would have brought the database back at runtime'],
      },
    ],
    underTheHood:
      'The editor writes drafts and assets to SQLite and a bucket. Publishing triggers a build, and previews render the exact production template against the draft. Redirects live in a single table exported to the host.',
    outcome:
      'The site went from seconds per page to milliseconds, hosting cost fell by more than half, and editors got a preview that matches production.',
    takeaways: [
      'Migration is a product feature',
      'Static does not mean slow to publish',
      'Search can be a file if the corpus is bounded',
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
