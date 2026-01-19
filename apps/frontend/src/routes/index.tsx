import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import Home from '@pages/Home';
import { Layout } from '@components/layouts';
import { Loading, PageNotFoundView } from '@components/common';
import { appRoutes } from './config';

const renderLazy = (lazyFn: any) => {
  const Component = lazy(lazyFn);
  return (
    <Suspense fallback={<Loading />}>
      <Component />
    </Suspense>
  );
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        path: '/',
        element: <Home />,
      },
      ...appRoutes.map((r) => ({
        path: r.path,
        element: renderLazy(r.lazy),
      })),
    ],
  },
  {
    path: '*',
    element: <PageNotFoundView />,
  },
]);
