import type { Source, Provider } from '../brain/knowledge';
export type Role = 'admin' | 'trainer' | 'learner';
export type Member = { id: string; label: string; role: Role; active: boolean };
export type Step = {
  screen: string;
  target: string;
  sw: string;
  en: string;
  whySw: string;
  whyEn: string;
};
export type Guide = { name: string; finish: string; steps: Step[] };
export type Connector = {
  capture?: Guide;
  issues?: { step: number; reason: string; candidate?: string }[];
  id: string;
  origin: string;
  app: string;
  draft: Guide;
  revision: number;
  live: Guide | null;
  enabled: boolean;
  version: number;
};
export type Run = {
  id: string;
  member: string;
  connector: string;
  name: string;
  version: number;
  started: number;
  completed: number | null;
  step: number;
  total: number;
  hints: number[];
};
export type Ticket = {
  knowledge?: boolean;
  question?: string;
  reply?: string;
  id: string;
  run: string;
  member: string;
  name: string;
  step: number;
  created: number;
  resolved: number | null;
};
export type Brand = { assistant?: string; name: string; color: string };
export type Workspace = {
  sources?: Source[];
  provider?: Provider;
  providers?: Provider[];
  aiEnabled?: boolean;
  brand: Brand;
  user: Member;
  members: Member[];
  apps: Connector[];
  runs: Run[];
  tickets: Ticket[];
};
export const colors = ['#4c35ba', '#006656', '#1a4778', '#963b23', '#752e74'];
export const sample: Guide = {
  name: 'Delivery records · Rekodi za mizigo',
  finish: 'viewed',
  steps: [
    {
      screen: 'home',
      target: 'deliveries',
      sw: 'Chagua “Deliveries” kuona mizigo iliyopokelewa.',
      en: 'Choose “Deliveries” to see received goods.',
      whySw: 'Rekodi za mizigo zinapatikana kwenye orodha hii.',
      whyEn: 'The delivery list contains the records we need.',
    },
    {
      screen: 'list',
      target: 'view',
      sw: 'Chagua “View record” kwenye mzigo wa Moshi.',
      en: 'Choose “View record” for the delivery from Moshi.',
      whySw: 'Angalia mji kabla ya kuchagua rekodi.',
      whyEn: 'Check the town before opening the record.',
    },
  ],
};
export function savings(
  completions: number,
  baseline: number,
  guided: number,
  setup: number,
  hourly: number,
) {
  const minutes = completions * (baseline - guided) - setup;
  return { minutes, tzs: Math.round((minutes * hourly) / 60) };
}
