import React from 'react';
import { Link } from 'react-router-dom';
import { Construction, ArrowLeft } from 'lucide-react';

/**
 * Payment cancel route disabled while payments are in development.
 */
export default function CheckoutCancel() {
  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center space-y-6">
      <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-3xl flex items-center justify-center mx-auto border border-amber-200/80 shadow-sm">
        <Construction className="h-8 w-8" />
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold font-heading text-zinc-900">
          Payments Currently in Development
        </h1>
        <p className="text-sm text-zinc-500 leading-relaxed">
          We are currently in development — Payments &amp; Pro plans coming soon. No charges were made to your account.
        </p>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          to="/pricing"
          className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition flex items-center justify-center gap-1.5 min-h-[44px]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Pricing</span>
        </Link>
        <Link
          to="/dashboard"
          className="w-full sm:w-auto px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl text-sm font-semibold transition min-h-[44px] flex items-center justify-center"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
