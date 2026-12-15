export const profile = {
  eyebrow: 'Full-Stack Engineer · Angular & NestJS',
  role: 'Full Stack Engineer',
  currentTitle: 'Angular Developer at Axolon',
  subhead:
    'I build enterprise-style Angular frontends and production SaaS backends with NestJS, React, Next.js, and PostgreSQL.',
  availability: 'Always open to interesting offers and news.',
  suitedFor: ['Angular', 'NestJS', 'Full-stack SaaS', 'API / backend'],
  replySla: 'I typically reply within 48 hours.',
  whyMe: {
    headline: 'Quiet setup, real ownership',
    support:
      'No studio theatrics — just a simple room, steady habits, and end-to-end execution from database schema to live deploy.',
    points: [
      {
        title: 'Rest & clear architecture',
        body: 'Good systems start with a rested mind. Stepping away on time prevents rushed schemas and brittle code.',
      },
      {
        title: 'Zero-bloat focus',
        body: 'A quiet room and a steady pedestal fan are enough to trace a 100k-line codebase or ship a client release.',
      },
      {
        title: 'Deep-work endurance',
        body: 'With a hot mug of coffee, I stay with thorny PostgreSQL RLS policies and API edge cases until they are clean.',
      },
      {
        title: 'Small, verifiable slices',
        body: 'Steady fuel, incremental delivery — shipping UI, data model, and deploy in tight loops that hold up in production.',
      },
    ],
  },
} as const;

export interface ResumeDoc {
  id: string;
  label: string;
  subtitle: string;
  url: string;
  tag: string;
}

export const RESUME_DOCS: readonly ResumeDoc[] = [
  {
    id: 'en',
    label: 'English Resume',
    subtitle: 'Global Full-Stack CV',
    url: '/assets/resumes/RISHIRAJ_SAJEEV_RESUME.pdf',
    tag: 'PDF',
  },
  {
    id: 'rirekisho',
    label: 'Rirekisho (履歴書)',
    subtitle: 'Standard Japanese format',
    url: '/assets/resumes/Rishiraj_Sajeev_Rirekisho.pdf',
    tag: 'JP',
  },
  {
    id: 'shokumu',
    label: 'Shokumu Keirekisho',
    subtitle: 'Work history (Japanese)',
    url: '/assets/resumes/Rishiraj_Sajeev_Shokumu_Keirekisho.pdf',
    tag: 'JP',
  },
];
