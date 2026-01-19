export type AppRoute = {
  path: string;
  lazy: () => Promise<{ default: React.ComponentType<any> }>;
};

export const appRoutes: AppRoute[] = [
  {
    path: '/About',
    lazy: () => import('@pages/About'),
  },
];

// 方便通过 path 快速查
export const routeMap = Object.fromEntries(appRoutes.map((r) => [r.path, r]));
