'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/shared/ui/Button';

const mainMenus = [
  { href: '/', label: 'Beranda', icon: 'm3 10 9-7 9 7v10h-6v-6H9v6H3Z' },
  { href: '/search', label: 'Jelajah Resep', icon: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 4 6 6' },
  { href: '/add-recipe', label: 'Tulis Resep', icon: 'M12 5v14M5 12h14', requiresAuth: true, mobileOnly: true },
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
  const router = useRouter();
  const [auth, setAuth] = useState({ isLoggedIn: false, userName: '' });
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const syncAuth = () => setAuth(readAuthState());
    syncAuth();
    setMenuOpen(false);
    window.addEventListener('storage', syncAuth);
    return () => window.removeEventListener('storage', syncAuth);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  function currentPage(href) {
    return pathname === href ? 'page' : undefined;
  }

  function handleLogout() {
    window.localStorage.removeItem('auth-token');
    window.localStorage.removeItem('auth-user');
    setAuth({ isLoggedIn: false, userName: '' });
    setMenuOpen(false);
    router.push('/login');
  }

  const desktopMenus = mainMenus.filter((menu) => !menu.mobileOnly);
  const mobileMenus = mainMenus.filter((menu) => !menu.requiresAuth || auth.isLoggedIn);
  const isProfileActive = pathname === '/profile' || pathname === '/account';

  return (
    <>
      <header className="sticky top-0 z-40 h-[4.5rem] shrink-0 border-b border-green-100/80 bg-white/90 text-green-950 shadow-xs backdrop-blur-md lg:h-20 max-lg:[&~main]:pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
        <nav aria-label="Navigasi utama" className="grid h-full w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 sm:px-6 lg:grid-cols-[auto_1fr_auto] lg:gap-x-6 lg:px-8">
          <Link href="/" className="inline-flex w-fit items-center gap-2.5 rounded-xl text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700 sm:gap-3 sm:text-2xl">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-green-800 font-serif text-2xl font-normal text-white ring-1 ring-green-500/40 sm:size-11 sm:text-3xl">R</span>
            <span>Ruang Resep<span className="text-green-700">.</span></span>
          </Link>

          <ul className="hidden h-full items-stretch justify-self-center lg:flex">
            {desktopMenus.map(({ href, label }) => (
              <li key={href} className="flex h-full">
                <Link
                  href={href}
                  aria-current={currentPage(href)}
                  className="flex h-full items-center whitespace-nowrap border-b-3 border-transparent px-7 text-lg font-semibold text-green-950 transition-colors hover:bg-green-50 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-green-700 aria-[current=page]:border-green-800 aria-[current=page]:text-green-800"
                >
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

                <div ref={dropdownRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    className={`group inline-flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 font-semibold transition-colors hover:bg-green-100 hover:text-green-900 focus-visible:outline-2 focus-visible:outline-green-700 ${
                      isProfileActive || menuOpen ? 'bg-green-50 text-green-800' : 'text-green-950'
                    }`}
                  >
                    <span className="max-w-[120px] truncate text-sm sm:max-w-[160px] sm:text-base">
                      {auth.userName}
                    </span>
                    <span
                      aria-hidden="true"
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-green-800 text-sm font-bold text-white ring-2 ring-green-200 transition-colors group-hover:bg-green-900 sm:size-10 sm:text-base"
                    >
                      {getInitials(auth.userName)}
                    </span>
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-52 origin-top-right overflow-hidden rounded-xl border border-green-100 bg-white py-1.5 shadow-xl"
                    >
                      <Link
                        href="/profile"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-green-50 hover:text-green-800 ${
                          pathname === '/profile' ? 'bg-green-50 font-semibold text-green-800' : 'text-green-950'
                        }`}
                      >
                        Profil Saya
                      </Link>
                      <Link
                        href="/account"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-green-50 hover:text-green-800 ${
                          pathname === '/account' ? 'bg-green-50 font-semibold text-green-800' : 'text-green-950'
                        }`}
                      >
                        Akun &amp; AI
                      </Link>
                      <div className="my-1 border-t border-green-100" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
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

      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-sm lg:hidden"
      >
        <ul className={`grid ${mobileMenus.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} gap-1 rounded-2xl border border-green-100 bg-white/95 p-1.5 shadow-lg backdrop-blur-md`}>
          {mobileMenus.map(({ href, label, icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={currentPage(href)}
                className="flex flex-col items-center justify-center gap-1 whitespace-nowrap rounded-xl border-b-3 border-transparent px-2 py-2 text-xs font-semibold text-green-950 transition-colors hover:bg-green-50 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-green-700 aria-[current=page]:border-green-800 aria-[current=page]:text-green-800"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5"
                >
                  <path d={icon} />
                </svg>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
