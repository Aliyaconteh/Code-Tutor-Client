import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar/Navbar';

export default function Layout() {
  return (
    <div className="min-h-screen bg-white dark:bg-dark-950">
      <Navbar />
      <main className="pt-16 min-h-[calc(100vh-4rem)]">
        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}