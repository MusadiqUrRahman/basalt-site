export type Tier = {
  name: string;
  tag?: string;
  line: string;
  price: string;
  duration: string;
  features: string[];
  cta: string;
};

export type TierGroup = { label: string; title: string; intro?: string; tiers: Tier[] };

export const pricingGroups: TierGroup[] = [
  {
    label: 'Build',
    title: 'Products and platforms.',
    tiers: [
      {
        name: 'Product sprint',
        line: 'One focused outcome, shipped in two weeks.',
        price: '$4,000 to $9,000',
        duration: '2 to 4 weeks',
        features: [
          'Scope agreed in one call',
          'Design and build in the same sprint',
          'Weekly preview link',
          'Deployed and documented',
          'One week of follow-up support',
        ],
        cta: 'Start a sprint',
      },
      {
        name: 'Full product build',
        tag: 'Most chosen',
        line: 'A complete product, from data model to the screen users live in.',
        price: '$12,000 to $30,000',
        duration: '4 to 10 weeks',
        features: [
          'Discovery and process mapping',
          'Authentication and roles',
          'Database and API design',
          'Admin and customer interfaces',
          'CI/CD and deployment',
          'Two weeks of post-launch support',
        ],
        cta: 'Start a project',
      },
      {
        name: 'AI system',
        line: 'An AI feature with evaluation and guardrails built in.',
        price: 'From $15,000',
        duration: '5 to 12 weeks',
        features: [
          'Everything in Full product build',
          'Model selection and evaluation',
          'Retrieval and tool integration',
          'Cost and latency budgets',
          'Human review flows',
          'Four weeks of support',
        ],
        cta: 'Request a quote',
      },
    ],
  },
  {
    label: 'Secure',
    title: 'Security that finds real problems.',
    tiers: [
      {
        name: 'Security review',
        line: 'A plain report of where you are exposed, ranked by severity.',
        price: '$1,200 to $3,000',
        duration: '1 to 2 weeks',
        features: [
          'Authentication and data handling review',
          'Dependency and supply-chain scan',
          'Infrastructure review',
          'Findings ranked by severity',
          'A remediation plan your team can act on',
          'A written report you can share',
        ],
        cta: 'Request a review',
      },
      {
        name: 'Penetration test',
        tag: 'Most chosen',
        line: 'We attack your app before someone else does, then show you exactly how.',
        price: '$3,000 to $8,000',
        duration: '2 to 4 weeks',
        features: [
          'OWASP Top 10 coverage',
          'Manual business-logic testing',
          'Authentication and session attacks',
          'API fuzzing and abuse testing',
          'Proof of concept for every finding',
          'Executive summary and technical report',
          'Free retest within 30 days',
        ],
        cta: 'Book a test',
      },
      {
        name: 'Hardening',
        line: 'The review, plus the fixes shipped into your codebase.',
        price: '$2,000 to $10,000',
        duration: '2 to 5 weeks',
        features: [
          'Everything in Security review',
          'We implement every fix ourselves',
          'Security headers and CSP',
          'Rate limiting and input validation',
          'Secrets management',
          'Scanning in your CI',
          'A handover session for your team',
        ],
        cta: 'Request a quote',
      },
    ],
  },
];

export const ongoing = [
  { name: 'Bug fixes and small features', price: '$60 to $160 per hour, or a fixed quote per task' },
  { name: 'Monthly maintenance', price: '$400 to $1,500 per month, depending on scope' },
  { name: 'Performance audit', price: '$600 per application, with recommendations' },
  { name: 'Security monitoring', price: '$300 to $1,500 per month, depending on scope' },
  { name: 'Retest after fixes', price: 'From $400 per cycle' },
];

export const included = [
  'A fixed quote before work begins',
  'Weekly progress with a live preview link',
  'Clean, documented code you own outright',
  'Deployment to your infrastructure or ours',
  'A direct line to the developer building it',
];
