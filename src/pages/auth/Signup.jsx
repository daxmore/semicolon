import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../../components/common/Logo';
import { BookOpen, Users, ShieldCheck, ArrowLeft } from 'lucide-react';

const step1Schema = yup.object({
  username: yup
    .string()
    .required('Username is required')
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must be at most 20 characters')
    .matches(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores are allowed'),
  email: yup.string().email('Please enter a valid email address').required('Email is required'),
  password: yup
    .string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters')
    .matches(/[A-Z]/, 'Password must include at least one uppercase letter')
    .matches(/[0-9]/, 'Password must include at least one number')
    .matches(/[\W_]/, 'Password must include at least one special character'),
});

export default function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register: registerStep1,
    handleSubmit: handleSubmitStep1,
    formState: { errors: errorsStep1 },
  } = useForm({
    resolver: yupResolver(step1Schema),
  });

  // Create account securely via AuthContext (no plaintext security answers stored)
  const onStep1Submit = async (values) => {
    try {
      setServerError('');
      setLoading(true);

      await signUp(values.email, values.password, values.username);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      console.error(err);
      setServerError(err.message || 'Error creating account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="antialiased bg-white lg:bg-zinc-100 min-h-[100dvh] flex items-stretch lg:items-center justify-center p-0 lg:p-4">
      <div className="w-full max-w-5xl bg-white rounded-none lg:rounded-3xl shadow-none lg:shadow-2xl overflow-hidden flex min-h-[100dvh] lg:min-h-[600px] border-0 lg:border lg:border-zinc-200">
        
        {/* Left Side - Form */}
        <div
          className="w-full lg:w-1/2 px-7 pt-12 pb-8 lg:p-16 flex flex-col justify-between"
          style={{
            paddingTop: 'max(3rem, calc(env(safe-area-inset-top, 0px) + 2rem))',
            paddingBottom: 'max(2rem, calc(env(safe-area-inset-bottom, 0px) + 1.5rem))',
          }}
        >
          <div className="my-auto lg:my-0">
            {/* Logo */}
            <div className="mb-8">
              <Logo className="h-7 w-auto" />
            </div>
            
            {/* Icon + Title side by side */}
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-teal-600 rounded-2xl flex items-center justify-center flex-shrink-0 text-white shadow-md">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-zinc-900 font-heading">
                  Get Started
                </h1>
                <p className="text-zinc-500 text-xs mt-0.5">
                  Create your Semicolon account
                </p>
              </div>
            </div>

            {/* Error Messages */}
            {serverError && (
              <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-xs">
                <p>{serverError}</p>
              </div>
            )}

            {/* Separator */}
            <div className="w-10 h-px bg-zinc-200 mb-6"></div>

            {/* Account Credentials */}
            <form onSubmit={handleSubmitStep1(onStep1Submit)} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Username</label>
                <input
                  type="text"
                  autoComplete="username"
                  {...registerStep1('username')}
                  required
                  className="input-underline w-full text-zinc-900 text-sm min-h-[44px]"
                  placeholder="Choose a username"
                />
                {errorsStep1.username && (
                  <p className="text-red-500 text-[11px] mt-1">{errorsStep1.username.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Email ID</label>
                <input
                  type="email"
                  autoComplete="email"
                  {...registerStep1('email')}
                  required
                  className="input-underline w-full text-zinc-900 text-sm min-h-[44px]"
                  placeholder="Enter your email"
                />
                {errorsStep1.email && (
                  <p className="text-red-500 text-[11px] mt-1">{errorsStep1.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Password</label>
                <input
                  type="password"
                  autoComplete="new-password"
                  {...registerStep1('password')}
                  required
                  className="input-underline w-full text-zinc-900 text-sm min-h-[44px]"
                  placeholder="Min 6 chars, uppercase, number, symbol"
                />
                {errorsStep1.password && (
                  <p className="text-red-500 text-[11px] mt-1">{errorsStep1.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-full transition-colors mt-6 disabled:opacity-50 text-sm cursor-pointer shadow-md flex items-center justify-center gap-2 min-h-[44px]"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          </div>

          <p className="mt-8 text-center text-zinc-500 text-xs">
            Already have an account? <Link to="/login" className="text-zinc-900 font-medium hover:text-teal-600">Log in</Link>
          </p>
        </div>
        
        {/* Right Side - Branding */}
        <div className="hidden lg:flex lg:w-1/2 teal-gradient relative overflow-hidden p-12 flex-col justify-between">
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl"></div>
          
          {/* Top floating icon */}
          <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center text-white">
            <BookOpen className="h-4 w-4" />
          </div>
          
          {/* Main headline */}
          <div className="relative z-10 my-auto">
            <h2 className="font-serif text-5xl text-white leading-tight">
              <span className="italic">Start</span><br />
              <span className="italic">Your Journey</span><br />
              <span className="font-semibold">to Mastery,</span><br />
              <span className="font-semibold">today</span>
            </h2>
          </div>
          
          {/* Floating Card Container */}
          <div className="relative z-10 card-float w-fit">
            <div className="bg-white rounded-2xl p-5 shadow-2xl w-64 space-y-3">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-teal-600 rounded-xl flex items-center justify-center flex-shrink-0 text-white">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-lg font-bold text-zinc-900 font-heading">5,234</p>
                  <p className="text-[10px] text-zinc-500">Happy Learners</p>
                </div>
              </div>
              
              <div className="space-y-1 text-xs pt-1 border-t border-zinc-100">
                <div className="flex justify-between text-zinc-600 text-[11px]">
                  <span>Books</span>
                  <span className="font-bold text-zinc-900">500+</span>
                </div>
                <div className="flex justify-between text-zinc-600 text-[11px]">
                  <span>Papers</span>
                  <span className="font-bold text-zinc-900">247</span>
                </div>
                <div className="flex justify-between text-zinc-600 text-[11px]">
                  <span>Videos</span>
                  <span className="font-bold text-zinc-900">100+</span>
                </div>
              </div>

              <Link to="/books" className="block text-center w-full py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 font-semibold text-[11px] rounded-lg transition">
                View All Resources
              </Link>
            </div>
            
            {/* Bottom icon badge */}
            <div className="absolute -bottom-3 -left-3 w-9 h-9 bg-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
