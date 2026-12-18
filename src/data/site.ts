export const site = {
  name: 'Basalt',
  legal: 'Basalt Studio',
  email: 'hello@basalt.studio',
  slogan: 'Software that holds its shape.',
  description:
    'Basalt is a small software studio. We design, build and run our own products, and take on a handful of client platforms each year.',
  nav: [
    { label: 'Products', href: '/products' },
    { label: 'Work', href: '/projects' },
    { label: 'Journal', href: '/writing' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
  productNav: [
    { label: 'Anvil', href: '/products#anvil' },
    { label: 'Kiln', href: '/products#kiln' },
    { label: 'All products', href: '/products' },
  ],
};

export type FooterGroup = { title: string; links: { label: string; href: string }[] };

export const footerGroups: FooterGroup[] = [
  {
    title: 'Products',
    links: [
      { label: 'Anvil', href: '/products#anvil' },
      { label: 'Kiln', href: '/products#kiln' },
      { label: 'All products', href: '/products' },
    ],
  },
  {
    title: 'Studio',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Work', href: '/projects' },
      { label: 'Pricing', href: '/pricing' },
    ],
  },
  {
    title: 'More',
    links: [
      { label: 'Journal', href: '/writing' },
      { label: 'Contact', href: '/contact' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
];
