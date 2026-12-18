export type Block =
  | { type: 'p'; text: string }
  | { type: 'h'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'quote'; text: string };

export type Post = {
  slug: string;
  date: string;
  title: string;
  summary: string;
  tags: string[];
  blocks: Block[];
};

export const posts: Post[] = [
  {
    slug: 'designing-for-the-second-year',
    date: '12 March 2026',
    title: 'Designing for the second year',
    summary: 'Most software is judged in month fourteen, not on launch day. A few habits that keep a codebase soft.',
    tags: ['engineering', 'architecture'],
    blocks: [
      { type: 'p', text: 'Launch is the easy part. The hard part is the second year, when the original team is busy, the requirements have drifted and the database has opinions. We design for that year from the first commit.' },
      { type: 'h', text: 'Make the boring path the default' },
      { type: 'p', text: 'A codebase stays healthy when the obvious way to add a feature is also the safe way. That means one place to fetch data, one way to authorize a request and one pattern for background work. Novelty is a cost you pay later.' },
      { type: 'h', text: 'Write down the why' },
      { type: 'p', text: 'Comments explain code. Decision records explain the code that is not there. We keep a short log of choices with the options we rejected, because the next person will ask exactly those questions.' },
      { type: 'h', text: 'Leave seams' },
      { type: 'p', text: 'Anything we expect to replace gets a seam: an interface, a queue, a boundary. Not because we expect to replace it, but because the cost of a seam is small and the cost of a rewrite is not.' },
      { type: 'quote', text: 'The best architecture is the one nobody notices while it absorbs three years of change.' },
      { type: 'h', text: 'Delete on schedule' },
      { type: 'p', text: 'Feature flags, migrations and old endpoints all want to live forever. We put an expiry on each one and treat removal as part of the feature, not a chore for later.' },
    ],
  },
  {
    slug: 'the-real-cost-of-a-dependency',
    date: '24 February 2026',
    title: 'The real cost of a dependency',
    summary: 'A package is not just code you did not write. It is a support contract with no contract. How we decide what to add.',
    tags: ['security', 'engineering'],
    blocks: [
      { type: 'p', text: 'Every dependency is a relationship. It brings code, but also a maintainer, a release cadence, a license, a security surface and a set of opinions about your runtime. We evaluate all of it, not just the download count.' },
      { type: 'h', text: 'What we check before adding a package' },
      { type: 'ul', items: ['Who maintains it, and how many people can publish a release?', 'How often does it break on a minor version?', 'Does it pull in a tree or a twig?', 'Can we remove it in a day if it goes bad?', 'Is the license compatible with what we are selling?'] },
      { type: 'h', text: 'Prefer a small wheel to a platform' },
      { type: 'p', text: 'A date library is a reasonable dependency. A UI framework that wants to own routing, styling and state is a platform decision, and should be made deliberately, at the start, with the whole team in the room.' },
      { type: 'h', text: 'Lock, scan, patch' },
      { type: 'p', text: 'A lockfile is not optional. Automated updates are fine if a human reads the diff. Security scanning is table stakes, but it only helps if someone owns the alerts.' },
      { type: 'quote', text: 'If you cannot explain what a dependency does, you own it anyway.' },
    ],
  },
  {
    slug: 'what-we-look-for-in-a-codebase',
    date: '9 January 2026',
    title: 'What we look for in a codebase',
    summary: 'A practical review checklist we run before taking over a project, from naming to the shape of the database.',
    tags: ['engineering', 'best practices'],
    blocks: [
      { type: 'p', text: 'Before we take over a codebase, we spend a day reading rather than running. These are the signals that tell us whether the second year will be cheap or expensive.' },
      { type: 'h', text: 'The shape of the data' },
      { type: 'p', text: 'Look at the schema first. Consistent names, real foreign keys and a clear owner for each table say more than any README. A schema full of nullable strings pretending to be enums predicts pain.' },
      { type: 'h', text: 'The path of a request' },
      { type: 'p', text: 'Can you trace one request from the route to the database and back? If a handler touches five layers and two global objects, every feature will cost double.' },
      { type: 'h', text: 'The tests that would fail' },
      { type: 'p', text: 'Coverage numbers are noise. We look for tests that assert behavior a user cares about, and for the ones we would trust before a Friday deploy.' },
      { type: 'ul', items: ['One obvious way to add an endpoint', 'Errors handled in one place, not everywhere', 'A deploy you can reproduce from a tag', 'Secrets outside the repository'] },
      { type: 'quote', text: 'Read the tests: they are the codebase’s honest description of itself.' },
    ],
  },
  {
    slug: 'shipping-small',
    date: '18 December 2025',
    title: 'Shipping small',
    summary: 'Why we cut client work into weekly slices, and what it does to trust, quality and scope.',
    tags: ['process', 'product'],
    blocks: [
      { type: 'p', text: 'Big reveals are for theaters. Software gets better when the client sees the real thing every week, even when it is rough, because feedback while the work is soft is cheap.' },
      { type: 'h', text: 'A week is a reviewable unit' },
      { type: 'p', text: 'A week of work is small enough to describe honestly and large enough to be worth deploying. It forces us to keep the app in a runnable state at all times, which is also the state you want for emergencies.' },
      { type: 'h', text: 'Scope is a dial, not a bin' },
      { type: 'p', text: 'When a week is running late, we cut scope, not quality. Seeing the slice helps the client make that trade with us instead of discovering it at the end.' },
      { type: 'quote', text: 'Trust is built in small visible increments.' },
      { type: 'h', text: 'What it costs' },
      { type: 'p', text: 'It costs discipline: a preview link, a short note and a decision log every week. We think that is a bargain against a two-month surprise.' },
    ],
  },
];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
