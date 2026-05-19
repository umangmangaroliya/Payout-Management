'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { LoginValidator, LoginInput } from '@/validators/auth';
import { useAuthStore } from '@/store/auth-store';
import { useToast } from '@/components/ui/toast';
import api from '@/services/api';
import { KeyRound, Mail, ShieldAlert, Loader2, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginValidator),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      const response: any = await api.post('/auth/login', data);
      if (response.success && response.data?.user) {
        setUser(response.data.user);
        toast(`Welcome back, ${response.data.user.name}!`, 'success');
        router.push('/dashboard');
      } else {
        toast(response.message || 'Login failed', 'error');
      }
    } catch (error: any) {
      toast(error.message || 'Invalid credentials or server error', 'error');
    }
  };

  const handleFillCredentials = (email: string, pass: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', pass, { shouldValidate: true });
    toast(`Pre-filled ${email} credentials!`, 'info');
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 text-zinc-100 min-h-screen relative overflow-hidden px-4">
      {/* Background Decorative Gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md z-10 space-y-8">
        {/* Brand Banner */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 p-0.5 shadow-lg shadow-indigo-500/20 mb-2">
            <div className="flex items-center justify-center w-full h-full rounded-[14px] bg-zinc-950">
              <span className="text-lg font-bold bg-gradient-to-r from-indigo-200 to-violet-200 bg-clip-text text-transparent">
                PM
              </span>
            </div>
          </div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            Payout Portal
          </h2>
          <p className="text-sm text-zinc-400">
            Sign in to access your role-based workstation.
          </p>
        </div>

        {/* Login Card */}
        <div className="p-8 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 backdrop-blur-xl shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block">
                Corporate Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <Mail className="h-4.5 w-4.5" />
                </span>
                <input
                  type="email"
                  {...register('email')}
                  placeholder="name@company.com"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-950 border text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-2 transition-all ${
                    errors.email
                      ? 'border-rose-500/50 focus:ring-rose-500/30'
                      : 'border-zinc-800 focus:ring-indigo-500/30 focus:border-indigo-500'
                  }`}
                  disabled={isSubmitting}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-rose-400 font-medium flex items-center gap-1.5 mt-1 animate-pulse">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block">
                  Password
                </label>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <KeyRound className="h-4.5 w-4.5" />
                </span>
                <input
                  type="password"
                  {...register('password')}
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-950 border text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-2 transition-all ${
                    errors.password
                      ? 'border-rose-500/50 focus:ring-rose-500/30'
                      : 'border-zinc-800 focus:ring-indigo-500/30 focus:border-indigo-500'
                  }`}
                  disabled={isSubmitting}
                />
              </div>
              {errors.password && (
                <p className="text-xs text-rose-400 font-medium flex items-center gap-1.5 mt-1 animate-pulse">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Quick Demo Accounts Helper */}
          <div className="mt-8 pt-6 border-t border-zinc-800/80 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-400">
              <Sparkles className="h-3.5 w-3.5" />
              Demo Workstations
            </div>
            <div className="grid grid-cols-2 gap-3">
              {/* OPS Station */}
              <button
                type="button"
                onClick={() => handleFillCredentials('ops@demo.com', 'ops123')}
                className="text-left p-3 rounded-xl border border-zinc-800/50 bg-zinc-950/40 hover:bg-zinc-800/20 hover:border-zinc-700/50 transition-all text-xs space-y-1.5 focus:outline-none"
              >
                <div className="font-bold text-zinc-300">Operations (OPS)</div>
                <div className="text-zinc-500 select-all font-mono">ops@demo.com</div>
                <div className="text-indigo-400 font-medium">Click to fill</div>
              </button>

              {/* FINANCE Station */}
              <button
                type="button"
                onClick={() => handleFillCredentials('finance@demo.com', 'fin123')}
                className="text-left p-3 rounded-xl border border-zinc-800/50 bg-zinc-950/40 hover:bg-zinc-800/20 hover:border-zinc-700/50 transition-all text-xs space-y-1.5 focus:outline-none"
              >
                <div className="font-bold text-zinc-300">Finance Approval</div>
                <div className="text-zinc-500 select-all font-mono">finance@demo.com</div>
                <div className="text-violet-400 font-medium">Click to fill</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
