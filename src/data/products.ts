export type Product = {
  slug: string;
  name: string;
  status: 'Live' | 'In development';
  line: string;
  body: string;
  href?: string;
  cta?: string;
  features?: { title: string; body: string }[];
};

export const products: Product[] = [
  {
    slug: 'anvil',
    name: 'Anvil',
    status: 'Live',
    line: 'Review AI work before it ships.',
    body: 'A review desk for people working with AI agents. Agents post plans, diffs and decisions as structured cards over MCP, and you approve or redirect them in the browser before any code lands.',
    href: '/products#anvil',
    cta: 'How it works',
    features: [
      { title: 'Plan first', body: 'Agents submit a plan before touching code, so you review intent instead of a wall of diff.' },
      { title: 'Live cards', body: 'Each change arrives as a card with the agent name, the reason and the files it touches.' },
      { title: 'Versioned', body: 'Every approval is a version. Restore the one before if a change goes sideways.' },
      { title: 'Scoped keys', body: 'An agent key gets only the permissions you pick, never the whole workspace.' },
    ],
  },
  {
    slug: 'kiln',
    name: 'Kiln',
    status: 'In development',
    line: 'Our next product.',
    body: 'We are building Kiln now. Leave your email and we will tell you when it opens.',
  },
];
