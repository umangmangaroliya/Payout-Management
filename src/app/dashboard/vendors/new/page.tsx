'use client';

import React from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { VendorValidator, VendorInput, VendorFormInput } from '@/validators/vendor';
import { useToast } from '@/components/ui/toast';
import api from '@/services/api';
import { ArrowLeft, Loader2, Building, Send, ShieldAlert, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function RegisterVendorPage() {
  const router = useRouter();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<VendorFormInput>({
    resolver: zodResolver(VendorValidator),
    defaultValues: {
      name: '',
      upi_id: '',
      bank_account: '',
      ifsc: '',
      is_active: true,
    },
  });

  // Watch fields to toggle styling
  const watchedUpi = watch('upi_id');
  const watchedAccount = watch('bank_account');
  const watchedIfsc = watch('ifsc');

  const onSubmit: SubmitHandler<VendorFormInput> = async (data) => {
    try {
      const response: any = await api.post('/vendors', data);
      if (response.success) {
        toast('Vendor registered successfully!', 'success');
        router.push('/dashboard/vendors');
      } else {
        toast(response.message || 'Failed to create vendor', 'error');
      }
    } catch (error: any) {
      toast(error.message || 'An unexpected error occurred during vendor creation', 'error');
    }
  };

  const handlePreFill = (type: 'upi' | 'bank') => {
    if (type === 'upi') {
      setValue('name', 'Acme Solutions Inc', { shouldValidate: true });
      setValue('upi_id', 'acme@okaxis', { shouldValidate: true });
      setValue('bank_account', '', { shouldValidate: true });
      setValue('ifsc', '', { shouldValidate: true });
      toast('Filled UPI payment model!', 'info');
    } else {
      setValue('name', 'Globex Global Logistics', { shouldValidate: true });
      setValue('upi_id', '', { shouldValidate: true });
      setValue('bank_account', '912048991204', { shouldValidate: true });
      setValue('ifsc', 'HDFC0000240', { shouldValidate: true });
      toast('Filled traditional Banking model!', 'info');
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Back link & Title */}
      <div className="space-y-2">
        <Link
          href="/dashboard/vendors"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-300 transition-colors uppercase tracking-wider focus:outline-none"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Directory
        </Link>
        <h2 className="text-xl font-bold text-zinc-100 uppercase tracking-wider">
          Register Vendor
        </h2>
        <p className="text-sm text-zinc-400">
          Establish vendor payout channels. You must configure either a **UPI ID** or **Bank Account + IFSC**.
        </p>
      </div>

      <div className="p-6 md:p-8 rounded-2xl border border-zinc-900 bg-zinc-900/10 shadow-2xl relative">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Vendor Name */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
              Vendor Legal Name *
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                <Building className="h-4.5 w-4.5" />
              </span>
              <input
                type="text"
                {...register('name')}
                placeholder="E.g., Acme Corporation Ltd."
                className={`w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-950 border text-sm text-zinc-200 placeholder-zinc-700 focus:outline-none focus:ring-2 transition-all ${
                  errors.name
                    ? 'border-rose-500/50 focus:ring-rose-500/30'
                    : 'border-zinc-850 focus:ring-indigo-500/30 focus:border-indigo-550'
                }`}
                disabled={isSubmitting}
              />
            </div>
            {errors.name && (
              <p className="text-xs text-rose-400 font-medium flex items-center gap-1.5 animate-pulse">
                <ShieldAlert className="h-3.5 w-3.5" />
                {String(errors.name.message)}
              </p>
            )}
          </div>

          {/* Payment Method Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Method A: UPI */}
            <div className={`p-5 rounded-xl border transition-all space-y-4 bg-zinc-950/30 ${
              watchedUpi 
                ? 'border-indigo-500/30 bg-indigo-950/5' 
                : 'border-zinc-900'
            }`}>
              <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                Option A: UPI Route
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold tracking-wider text-zinc-400 block">
                  UPI VPA ID
                </label>
                <input
                  type="text"
                  {...register('upi_id')}
                  placeholder="name@upi"
                  className={`w-full px-4 py-2.5 rounded-lg bg-zinc-950 border text-sm text-zinc-200 placeholder-zinc-700 focus:outline-none focus:ring-2 transition-all ${
                    errors.upi_id
                      ? 'border-rose-500/50 focus:ring-rose-500/30'
                      : 'border-zinc-900 focus:ring-indigo-500/20'
                  }`}
                  disabled={isSubmitting}
                />
                {errors.upi_id && (
                  <p className="text-[11px] text-rose-400 font-medium flex items-center gap-1">
                    <ShieldAlert className="h-3 w-3" />
                    {String(errors.upi_id.message)}
                  </p>
                )}
              </div>
            </div>

            {/* Method B: Traditional Bank */}
            <div className={`p-5 rounded-xl border transition-all space-y-4 bg-zinc-950/30 ${
              watchedAccount || watchedIfsc
                ? 'border-violet-500/30 bg-violet-950/5' 
                : 'border-zinc-900'
            }`}>
              <div className="text-xs font-bold text-violet-400 uppercase tracking-wider">
                Option B: Traditional Bank Route
              </div>

              {/* Account Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold tracking-wider text-zinc-400 block">
                  Bank Account Number
                </label>
                <input
                  type="text"
                  {...register('bank_account')}
                  placeholder="9 to 18 digits"
                  className={`w-full px-4 py-2 rounded-lg bg-zinc-950 border text-sm text-zinc-200 placeholder-zinc-700 focus:outline-none focus:ring-2 transition-all ${
                    errors.bank_account
                      ? 'border-rose-500/50 focus:ring-rose-500/30'
                      : 'border-zinc-900 focus:ring-indigo-500/20'
                  }`}
                  disabled={isSubmitting}
                />
                {errors.bank_account && (
                  <p className="text-[11px] text-rose-400 font-medium flex items-center gap-1">
                    <ShieldAlert className="h-3 w-3" />
                    {String(errors.bank_account.message)}
                  </p>
                )}
              </div>

              {/* IFSC */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold tracking-wider text-zinc-400 block">
                  IFSC Code
                </label>
                <input
                  type="text"
                  {...register('ifsc')}
                  placeholder="11 alpha-numeric, e.g. SBIN0001234"
                  onChange={(e) => setValue('ifsc', e.target.value.toUpperCase())}
                  className={`w-full px-4 py-2 rounded-lg bg-zinc-950 border text-sm text-zinc-200 placeholder-zinc-700 focus:outline-none focus:ring-2 transition-all ${
                    errors.ifsc
                      ? 'border-rose-500/50 focus:ring-rose-500/30'
                      : 'border-zinc-900 focus:ring-indigo-500/20'
                  }`}
                  disabled={isSubmitting}
                />
                {errors.ifsc && (
                  <p className="text-[11px] text-rose-400 font-medium flex items-center gap-1">
                    <ShieldAlert className="h-3 w-3" />
                    {String(errors.ifsc.message)}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Active Checkbox */}
          <div className="flex items-center gap-2.5 pt-2">
            <input
              type="checkbox"
              id="is_active"
              {...register('is_active')}
              className="h-4.5 w-4.5 rounded border-zinc-800 bg-zinc-950 text-indigo-600 focus:ring-indigo-500/20 focus:ring-offset-zinc-950 focus:outline-none"
              disabled={isSubmitting}
            />
            <label
              htmlFor="is_active"
              className="text-xs font-semibold uppercase tracking-wider text-zinc-400 cursor-pointer select-none"
            >
              Mark Vendor Active (Receiving payouts)
            </label>
          </div>

          {/* Form Actions */}
          <div className="pt-4 flex items-center justify-between gap-4 border-t border-zinc-900">
            {/* Direct Fill buttons for ease of test evaluation */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handlePreFill('upi')}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-800/80 hover:border-zinc-700 bg-zinc-950/20 text-[10px] font-bold text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer"
              >
                <Sparkles className="h-3 w-3 text-indigo-400" />
                Fill UPI Demo
              </button>
              <button
                type="button"
                onClick={() => handlePreFill('bank')}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-800/80 hover:border-zinc-700 bg-zinc-950/20 text-[10px] font-bold text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer"
              >
                <Sparkles className="h-3 w-3 text-violet-400" />
                Fill Bank Demo
              </button>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/dashboard/vendors"
                className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-zinc-850 hover:bg-zinc-800/20 text-zinc-400 hover:text-zinc-200 transition-all focus:outline-none"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/10 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none focus:outline-none cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    Registering...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Save Vendor
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
