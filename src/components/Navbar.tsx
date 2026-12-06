import { ChevronDown, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AppView, Session } from '../types';

interface NavbarProps {
  activeView: AppView;
  session: Session | null;
  activeBookingCount: number;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
}

export function Navbar({
  activeView,
  session,
  activeBookingCount,
  onNavigate,
  onLogout,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const navItems: { id: AppView; label: string }[] = [
    { id: 'fleet', label: 'Fleet' },
    { id: 'bookings', label: 'My Bookings' },
    { id: 'how-it-works', label: 'How It Works' },
    { id: 'admin', label: 'Admin' },
  ];

  const handleLinkClick = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('fleet')}
          className="cursor-pointer font-[var(--font-display)] text-xl font-bold tracking-tight text-slate-950 transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
        >
          SwiftDrive
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`relative cursor-pointer py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 ${
                  isActive
                    ? 'text-slate-950 after:absolute after:inset-x-0 after:-bottom-[19px] after:h-0.5 after:bg-blue-700'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
                {item.id === 'bookings' && session && activeBookingCount > 0 && (
                  <span className="ml-1.5 font-mono text-xs text-blue-700 tabular-nums">
                    ({activeBookingCount})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary account/sign-in action */}
        <div className="flex items-center gap-3 shrink-0">
          {session ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-900 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
              >
                <UserIcon className="h-4 w-4 text-slate-500" />
                <span className="max-w-[120px] truncate">{session.name.split(' ')[0]}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-slate-900">{session.name}</p>
                    <p className="truncate text-xs text-slate-500">{session.email}</p>
                    <p className="mt-1 text-xs font-medium text-blue-700 capitalize">
                      {session.role} Account
                    </p>
                  </div>
                  <div className="pt-1.5">
                    <button
                      type="button"
                      onClick={() => handleLinkClick('bookings')}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      <span>My Bookings</span>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {activeBookingCount}
                      </span>
                    </button>
                    {session.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => handleLinkClick('admin')}
                        className="flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        Admin Dashboard
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onLogout();
                      }}
                      className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-lg border-t border-slate-100 px-3 py-2 text-left text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleLinkClick('auth')}
              className="h-10 cursor-pointer rounded-lg bg-blue-700 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`flex h-11 cursor-pointer items-center justify-between rounded-lg px-3 text-left text-sm font-medium ${
                    isActive ? 'bg-slate-100 text-slate-950' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'bookings' && session && activeBookingCount > 0 && (
                    <span className="font-mono text-xs text-blue-700 tabular-nums">
                      {activeBookingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
