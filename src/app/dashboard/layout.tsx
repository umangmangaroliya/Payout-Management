'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { useToast } from '@/components/ui/toast';
import {
  LayoutDashboard,
  Users2,
  Receipt,
  LogOut,
  Menu,
  X,
  Loader2,
  Shield,
  Briefcase,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, checkSession, logout } = useAuthStore();
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const initSession = async () => {
      const activeUser = await checkSession();
      if (!activeUser) {
        toast('Your session has expired. Please log in again.', 'info');
        router.push('/login');
      }
    };
    if (!isAuthenticated) {
      initSession();
    }
  }, [isAuthenticated, checkSession, router, toast]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 text-zinc-100 min-h-screen">
        <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
        <span className="text-xs text-zinc-400 mt-2 tracking-wider uppercase font-semibold">
          Securing Workspace...
        </span>
      </div>
    );
  }

  const navItems = [
    { name: 'Summary', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Payout Requests', href: '/dashboard/payouts', icon: Receipt },
    { name: 'Vendors Database', href: '/dashboard/vendors', icon: Users2 },
  ];

  const handleLogout = async () => {
    await logout();
    toast('Logged out successfully.', 'success');
  };

  const getPageTitle = () => {
    if (pathname.includes('/vendors/new')) return 'Register Vendor';
    if (pathname.includes('/vendors')) return 'Vendors Registry';
    if (pathname.includes('/payouts/new')) return 'Draft Payout';
    if (pathname.includes('/payouts/')) return 'Payout Record';
    if (pathname.includes('/payouts')) return 'Payout Transactions';
    return 'Summary Dashboard';
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row relative">
      {/* Background radial highlight */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 bg-zinc-900/40 border-r border-zinc-900 backdrop-blur-md">
        {/* Branding header */}
        <div className="h-16 flex items-center px-6 border-b border-zinc-900 gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-500 p-0.5 shadow-md shadow-indigo-500/10">
            <div className="flex items-center justify-center w-full h-full rounded-[6px] bg-zinc-950">
              <span className="text-xs font-bold text-zinc-200">PM</span>
            </div>
          </div>
          <span className="font-bold text-sm tracking-tight text-zinc-200 uppercase">
            Payout Flow
          </span>
        </div>

        {/* User Card */}
        <div className="p-4 border-b border-zinc-900 flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700/50 flex items-center justify-center font-bold text-sm text-indigo-400">
              {user?.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-zinc-200 truncate">{user?.name}</p>
              <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
            </div>
          </div>

          {/* Role badge */}
          <div
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold w-fit mt-1 border ${
              user?.role === 'FINANCE'
                ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-400'
                : 'bg-amber-950/60 border-amber-500/30 text-amber-400'
            }`}
          >
            {user?.role === 'FINANCE' ? (
              <>
                <Shield className="h-3 w-3" />
                FINANCE
              </>
            ) : (
              <>
                <Briefcase className="h-3 w-3" />
                OPS OFFICER
              </>
            )}
          </div>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-indigo-600/10 border-l-2 border-indigo-500 text-indigo-400 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/20'
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout at bottom */}
        <div className="p-4 border-t border-zinc-900">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-950/10 transition-colors focus:outline-none cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Header - Mobile */}
      <div className="md:hidden h-16 shrink-0 bg-zinc-900/60 border-b border-zinc-900 backdrop-blur-md flex items-center justify-between px-6 z-20 w-full">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-500 p-0.5">
            <div className="flex items-center justify-center w-full h-full rounded-[6px] bg-zinc-950">
              <span className="text-xs font-bold text-zinc-200">PM</span>
            </div>
          </div>
          <span className="font-bold text-sm tracking-tight text-zinc-200">PAYOUT FLOW</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="text-zinc-400 hover:text-zinc-200 focus:outline-none"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* Drawer Menu - Mobile */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-30 flex">
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Sidebar Drawer */}
          <div className="relative flex flex-col w-64 max-w-xs bg-zinc-950 border-r border-zinc-900 p-4 space-y-4">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-200"
            >
              <X className="h-6 w-6" />
            </button>

            <div className="p-2 border-b border-zinc-900 space-y-2 pt-8">
              <p className="text-sm font-semibold text-zinc-200">{user?.name}</p>
              <div
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  user?.role === 'FINANCE'
                    ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-400'
                    : 'bg-amber-950/60 border-amber-500/30 text-amber-400'
                }`}
              >
                {user?.role === 'FINANCE' ? 'FINANCE APPROVER' : 'OPERATIONS OFFICER'}
              </div>
            </div>

            <nav className="flex-1 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-indigo-600/10 border-l-2 border-indigo-500 text-indigo-400 font-bold'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/20'
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-zinc-950">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-950/10 transition-colors focus:outline-none cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Work Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header - Desktop only */}
        <header className="hidden md:flex h-16 shrink-0 bg-zinc-950/60 border-b border-zinc-900/80 backdrop-blur-md items-center justify-between px-8 z-10">
          <h1 className="text-lg font-bold tracking-tight text-zinc-100">
            {getPageTitle()}
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-xs text-zinc-500 font-mono">
              SYSTEM: ACTIVE fallback
            </span>
          </div>
        </header>

        {/* Content Wrapper */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto w-full max-w-7xl mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
