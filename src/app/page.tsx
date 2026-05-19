'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const { checkSession, isAuthenticated } = useAuthStore();

  useEffect(() => {
    const initialize = async () => {
      const user = await checkSession();
      if (user) {
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    };
    initialize();
  }, [checkSession, router]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 text-zinc-100 p-6 min-h-screen">
      <div className="flex flex-col items-center max-w-sm text-center space-y-4">
        {/* Sleek Gradient Branding Ring */}
        <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 p-0.5 shadow-lg shadow-indigo-500/20">
          <div className="flex items-center justify-center w-full h-full rounded-[14px] bg-zinc-950">
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-200 to-violet-200 bg-clip-text text-transparent">
              PM
            </span>
          </div>
        </div>

        <h1 className="text-xl font-semibold tracking-tight text-zinc-200">
          Payout Management
        </h1>
        <p className="text-sm text-zinc-400">
          Loading secure session parameters...
        </p>
        <Loader2 className="h-5 w-5 text-indigo-500 animate-spin mt-4" />
      </div>
    </div>
  );
}
