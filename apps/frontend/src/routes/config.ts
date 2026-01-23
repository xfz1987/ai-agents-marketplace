export type AppRoute = {
  path: string;
  lazy: () => Promise<{ default: React.ComponentType<unknown> }>;
};

export const appRoutes: AppRoute[] = [
  {
    path: '/agents/:id',
    lazy: () => import('@pages/AgentDetail'),
  },
  {
    path: '/publish',
    lazy: () => import('@pages/PublishAgent'),
  },
  {
    path: '/bills',
    lazy: () => import('@pages/Bills'),
  },
  {
    path: '/dao/disputes/:id',
    lazy: () => import('@pages/Dispute'),
  },
  {
    path: '/dashboard',
    lazy: () => import('@pages/Dashboard'),
  },
  {
    path: '/wallet',
    lazy: () => import('@pages/Wallet'),
  },
  {
    path: '/docs',
    lazy: () => import('@pages/Docs'),
  },
];

export const routeMap = Object.fromEntries(appRoutes.map((r) => [r.path, r]));
