export type Voice = { quote: string; name: string; detail?: string; main?: boolean };

export const voices: Voice[] = [
  {
    quote:
      'The team rebuilt our finance platform without pausing the business. Every Friday we saw the real thing, and every Monday our feedback was already in it. The close is two days now.',
    name: 'Operations lead',
    detail: 'Finance platform',
    main: true,
  },
  {
    quote: 'Small team, direct answers, no account manager in between. Will come back.',
    name: 'Repeat client, Germany',
    detail: 'Two projects',
  },
  {
    quote: 'They found the thing we were worried about, then fixed it properly. Fast and calm.',
    name: 'Client, Sweden',
  },
  {
    quote: 'The handover was better than most onboarding docs I have paid for.',
    name: 'Founder, SaaS',
  },
];
