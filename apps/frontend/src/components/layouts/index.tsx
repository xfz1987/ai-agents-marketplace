import { Outlet } from 'react-router-dom';
import type { FC } from 'react';
import { Header } from '../common/Header';

export const Layout: FC = () => {
  return (
    <div className="min-h-screen bg-[#130725] font-sans">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
};
