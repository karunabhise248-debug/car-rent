import { AlertCircle, ArrowRight, KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Session, User } from '../types';
import { toISODate } from '../utils/storage';

interface AuthViewProps {
  users: User[];
  hasPendingBooking: boolean;
  onLoginSuccess: (session: Session) => void;
  onRegisterSuccess: (newUser: User, session: Session) => void;
  onCancel: () => void;
}

export function AuthView({
  users,
  hasPendingBooking,
  onLoginSuccess,
  onRegisterSuccess,
  onCancel,
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError('');
  };

  const fillDemoAccount = (type: 'customer' | 'admin') => {
    setMode('login');
    setError('');
    if (type === 'customer') {
      setEmail('aarav@example.com');
      setPassword('customer123');
    } else {
      setEmail('admin@swiftdrive.in');
      setPassword('admin123');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'login') {
      const matched = users.find(
        (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
      );
      if (!matched) {
        setError('Invalid email or password. Try one of the demo accounts below or register.');
        return;
      }

      onLoginSuccess({
        userId: matched.id,
        name: matched.name,
        email: matched.email,
        phone: matched.phone,
        role: matched.role,
      });
      return;
    }

    // Registration validation
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.trim().length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      setError('An account with this email already exists. Please sign in instead.');
      return;
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password,
      role: 'customer',
      createdAt: toISODate(0),
    };

    onRegisterSuccess(newUser, {
      userId: newUser.id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      role: newUser.role,
    });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left Info Panel */}
        <div className="lg:col-span-5">
          <p className="text-sm font-medium text-blue-700">Account Access</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            {mode === 'login' ? 'Sign in to SwiftDrive' : 'Create your renter account'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Manage reservations, download booking receipts, or access the fleet administration
            dashboard. All accounts and sessions are stored locally in your browser.
          </p>

          {hasPendingBooking && (
            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-sm text-blue-950">
              <p className="font-semibold">Your selected car and trip dates are saved</p>
              <p className="mt-1 text-xs leading-relaxed text-blue-900">
                Sign in or create an account to return directly to your booking summary and
                confirm.
              </p>
            </div>
          )}

          {/* Demo Accounts Box for College Project Viva */}
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-sm font-semibold text-slate-950">Quick Demo Credentials</h2>
            <p className="mt-1 text-xs text-slate-600">
              Use one-click autofill to test customer booking or admin fleet management:
            </p>

            <div className="mt-4 space-y-3">
              <button
                type="button"
                onClick={() => fillDemoAccount('customer')}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-blue-700"
              >
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-950">
                    <KeyRound className="h-3.5 w-3.5 text-blue-700" />
                    Demo Customer
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">
                    aarav@example.com · customer123
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => fillDemoAccount('admin')}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-blue-700"
              >
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-950">
                    <ShieldCheck className="h-3.5 w-3.5 text-blue-700" />
                    Demo Fleet Admin
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">
                    admin@swiftdrive.in · admin123
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`h-10 cursor-pointer rounded-md text-sm font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => switchMode('register')}
              className={`h-10 cursor-pointer rounded-md text-sm font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-medium text-slate-700">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Kulkarni"
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="auth-phone" className="block text-xs font-medium text-slate-700">
                    Mobile Number
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3.5 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-medium text-slate-700">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
              >
                {mode === 'register' && <UserPlus className="h-4 w-4" />}
                {mode === 'login' ? 'Sign In' : 'Create Customer Account'}
              </button>
            </div>

            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={onCancel}
                className="cursor-pointer text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                Return to Fleet Showroom
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
