'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/shared/ui/Button';

const baseMenus = [
  { href: '/', label: 'Beranda', icon: 'm3 10 9-7 9 7v10h-6v-6H9v6H3Z' },
  { href: '/search', label: 'Jelajah Resep', icon: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 4 6 6' },
  { href: '/account', label: 'Akun & AI', icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z', requiresAuth: true },
  { href: '/add-recipe', label: 'Tulis Resep', icon: 'M12 5v14M5 12h14', requiresAuth: true, mobileOnly: true },
  { href: '/profile', label: 'Profil', icon: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2', requiresAuth: true, mobileOnly: true },
];

function getInitials(name) {
  if (!name) return 'P';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

function readAuthState() {
  if (typeof window === 'undefined') {
    return { isLoggedIn: false, userName: '' };
  }
  const token = window.localStorage.getItem('auth-token');
  if (!token) {
    return { isLoggedIn: false, userName: '' };
  }
  try {
    const rawUser = window.localStorage.getItem('auth-user');
    const parsedUser = rawUser ? JSON.parse(rawUser) : null;
    const userName = parsedUser?.name || parsedUser?.email || 'Profil';
    return { isLoggedIn: true, userName };
  } catch {
    return { isLoggedIn: true, userName: 'Profil' };
  }
}

export default function Navbar() {
  const pathname = usePathname();
  const [auth, setAuth] = useState({ isLoggedIn: false, userName: '' });

  useEffect(() => {
    const syncAuth = () => setAuth(readAuthState());
    syncAuth();
    window.addEventListener('storage', syncAuth);
    return () => window.removeEventListener('storage', syncAuth);
  }, [pathname]);

  function currentPage(href) {
    return pathname === href ? 'page' : undefined;
  }

  const visibleMenus = baseMenus.filter((menu) => !menu.requiresAuth || auth.isLoggedIn);

  return (
    <header className="sticky top-0 z-40 h-[4.5rem] shrink-0 border-b border-green-100/80 bg-white/90 text-green-950 shadow-xs backdrop-blur-md lg:h-20 max-lg:[&+main]:pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <nav aria-label="Navigasi utama" className="grid h-full w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 sm:px-6 lg:grid-cols-[auto_1fr_auto] lg:gap-x-6 lg:px-8">
        <Link href="/" className="inline-flex w-fit items-center gap-2.5 rounded-xl text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700 sm:gap-3 sm:text-2xl">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-green-800 font-serif text-2xl font-normal text-white ring-1 ring-green-500/40 sm:size-11 sm:text-3xl">R</span>
          <span>Ruang Resep<span className="text-green-700">.</span></span>
        </Link>

        <ul className={`fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-sm ${visibleMenus.length === 5 ? 'grid-cols-5' : 'grid-cols-2'} gap-1 rounded-2xl border border-green-100 bg-white p-1.5 shadow-lg lg:static lg:mx-0 lg:flex lg:h-full lg:max-w-none lg:items-stretch lg:gap-0 lg:justify-self-center lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}>
          {visibleMenus.map(({ href, label, icon, mobileOnly }) => (
            <li key={href} className={mobileOnly ? 'lg:hidden' : 'lg:flex lg:h-full'}>
              <Link
                href={href}
                aria-current={currentPage(href)}
                className="flex flex-col items-center justify-center gap-1 whitespace-nowrap rounded-lg border-b-3 border-transparent px-2 py-2 text-xs font-semibold text-green-950 transition-colors hover:bg-green-50 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-green-700 aria-[current=page]:border-green-800 aria-[current=page]:text-green-800 lg:h-full lg:flex-row lg:rounded-none lg:px-7 lg:py-0 lg:text-lg"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5 lg:hidden"
                >
                  <path d={icon} />
                </svg>
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-3 text-sm text-green-900 sm:gap-4 sm:text-base">
          {auth.isLoggedIn ? (
            <>
              <Button
                href="/add-recipe"
                aria-current={currentPage('/add-recipe')}
                className="max-lg:hidden text-base px-5 py-2.5"
              >
                <span aria-hidden="true">+</span> Tulis Resep
              </Button>

              <Link
                href="/profile"
                aria-current={currentPage('/profile')}
                className="group inline-flex items-center gap-3 rounded-lg px-2.5 py-1.5 font-semibold text-green-950 transition-colors hover:bg-green-100 hover:text-green-900 focus-visible:outline-2 focus-visible:outline-green-700 aria-[current=page]:text-green-800"
              >
                <span className="max-w-[160px] truncate text-base">{auth.userName}</span>
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-green-800 text-base font-bold text-white ring-2 ring-green-200 transition-colors group-hover:bg-green-900 group-aria-[current=page]:ring-green-800"
                >
                  {getInitials(auth.userName)}
                </span>
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" aria-current={currentPage('/login')} className="rounded-lg px-3.5 py-2 font-semibold transition-colors hover:bg-green-100 hover:text-green-900 aria-[current=page]:bg-green-800 aria-[current=page]:text-white">Masuk</Link>
              <Link href="/register" aria-current={currentPage('/register')} className="rounded-lg border border-green-800 px-4 py-2 font-semibold text-green-800 transition-colors hover:bg-green-800 hover:text-white aria-[current=page]:bg-green-800 aria-[current=page]:text-white">Daftar</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
