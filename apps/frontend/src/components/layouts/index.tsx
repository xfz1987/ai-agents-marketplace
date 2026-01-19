import { Outlet } from 'react-router-dom';
import type { FC } from 'react';

export const Layout: FC = () => {
  return (
    <div className="min-h-screen bg-[#130725] font-sans">
      <main className="container mx-auto px-4">
        <Outlet />
      </main>
    </div>
  );
};
