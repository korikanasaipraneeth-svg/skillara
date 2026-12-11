import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePortal } from '../services/portalStore';

interface AuthPageProps {
  mode: 'signin' | 'signup';
  onClose: () => void;
  onSwitchMode: (mode: 'signin' | 'signup') => void;
  onAuthSuccess?: () => void;
}

export function AuthPage({ mode, onClose, onSwitchMode, onAuthSuccess }: AuthPageProps) {
  const { login, register } = usePortal();
  const isSignIn = mode === 'signin';

  const [fullName, setFullName] = useState('');
  const [secondaryField, setSecondaryField] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [role, setRole] = useState<'seeker' | 'recruiter'>('seeker');
  const [submitted, setSubmitted] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!email.trim() || !password.trim()) {
      setAuthError('Please enter both email and password.');
      return;
    }
    if (!isSignIn && !fullName.trim()) {
      setAuthError('Please enter your full name.');
      return;
    }

    if (isSignIn) {
      const res = login(email, password);
      if (!res.ok) {
        setAuthError(res.error || 'Invalid credentials.');
        return;
      }
      setSubmitted(true);
      onAuthSuccess?.();
    } else {
      const res = register({
        name: fullName,
        email,
        password,
        role: role === 'recruiter' ? 'company' : 'candidate',
        companyName: role === 'recruiter' ? secondaryField : undefined,
        headline: role === 'seeker' ? secondaryField : undefined,
      });
      if (!res.ok) {
        setAuthError(res.error || 'Registration failed.');
        return;
      }
      setSubmitted(true);
      onAuthSuccess?.();
    }
  };

  const handleSwitch = () => {
    setSubmitted(false);
    setPassword('');
    setSecondaryField('');
    onSwitchMode(isSignIn ? 'signup' : 'signin');
  };

  const isRecruiterSignUp = !isSignIn && role === 'recruiter';

  return (
    <div className="Skillora-bg-canvas min-h-screen lg:h-screen lg:overflow-hidden w-full flex flex-col justify-between">
      {/* Minimal Auth Header */}
      <header className="flex w-full shrink-0 items-center justify-between px-6 sm:px-10 lg:px-16 py-4 border-b border-[#ebe0e0]/60 bg-[#fffbff]/60 backdrop-blur-xs">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3f0d12] transition hover:opacity-75"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Skillora</span>
        </button>

        <div className="flex items-baseline gap-2">
          <span className="font-display text-[28px] font-bold leading-none text-[#3f0d12]">
            Skillora
          </span>
          <span className="hidden sm:inline font-handwritten text-xl text-[#2e1065]">
            Dream. Apply. Grow.
          </span>
        </div>
      </header>

      {/* Full-Screen Two-Column Editorial Auth Layout */}
      <main className="flex-1 flex w-full min-h-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="grid w-full grid-cols-1 lg:grid-cols-12"
          >
          {/* Left Editorial Showcase Panel */}
          <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between border-r border-[#ebe0e0] bg-[#f5f3ff]/80 px-10 xl:px-14 py-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05 }}
              className="space-y-5"
            >
              <span className="inline-flex items-center rounded-full border border-[#ebe0e0] bg-[#fffbff] px-3.5 py-1 font-handwritten text-xl text-[#2e1065]">
                {isRecruiterSignUp ? 'For Hiring Teams' : 'Your Career Journal'}
              </span>

              <h2 className="font-handwritten text-[40px] font-bold leading-[46px] text-[#3f0d12]">
                {isSignIn ? (
                  <>
                    Pick up right
                    <br />
                    where you left off.
                  </>
                ) : isRecruiterSignUp ? (
                  <>
                    Hire builders who
                    <br />
                    care about craft.
                  </>
                ) : (
                  <>
                    Begin your
                    <br />
                    next chapter.
                  </>
                )}
              </h2>

              <div className="rounded-2xl border border-[#ebe0e0] bg-[#fffbff] p-2 shadow-xs">
                <div className="h-48 w-full overflow-hidden rounded-xl bg-[#f5f3ff]">
                  <img
                    src="/images/auth-editorial-3d.jpg"
                    alt="3D editorial illustration of a sunlit creative workspace"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <ul className="space-y-2.5 pt-2 text-sm text-[#201a1b]">
                {isRecruiterSignUp ? (
                  <>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2e1065]" />
                      <span>Curated, high-intent candidate profiles</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Sparkles className="h-4 w-4 shrink-0 text-[#2e1065]" />
                      <span>Structured role &amp; salary transparency</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <BookmarkCheck className="h-4 w-4 shrink-0 text-[#2e1065]" />
                      <span>Direct team &amp; interview scheduling</span>
                    </li>
                  </>
                ) : (
                  <>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2e1065]" />
                      <span>100% transparent salary ranges</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Sparkles className="h-4 w-4 shrink-0 text-[#2e1065]" />
                      <span>One-click journal applications</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <BookmarkCheck className="h-4 w-4 shrink-0 text-[#2e1065]" />
                      <span>Track saved roles &amp; interviews</span>
                    </li>
                  </>
                )}
              </ul>
            </motion.div>

            <div className="mt-6 flex items-center gap-4 border-t border-[#ebe0e0] pt-4">
              <div className="flex -space-x-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#fffbff] bg-[#3f0d12] text-xs font-bold text-[#fef2f2]">
                  P
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#fffbff] bg-[#2e1065] text-xs font-bold text-[#fef2f2]">
                  A
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#fffbff] bg-[#534343] text-xs font-bold text-[#fef2f2]">
                  M
                </span>
              </div>
              <p className="text-xs font-semibold tracking-[0.3px] text-[#534343]">
                Trusted by 120,000+ builders
              </p>
            </div>
          </aside>

          {/* Right Sign-In / Sign-Up Form Panel */}
          <section className="lg:col-span-7 flex flex-col justify-center bg-[#fffbff]/90 px-6 py-6 sm:px-12 lg:px-16 xl:px-24">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.06 }}
              className="mx-auto w-full max-w-lg"
            >
            <div>
              <h1 className="font-display text-[42px] sm:text-[46px] font-bold leading-[50px] text-[#3f0d12]">
                {isSignIn ? (
                  <>
                    Welcome{' '}
                    <span className="relative inline-block">
                      Back.
                      <svg
                        viewBox="0 0 120 12"
                        fill="none"
                        className="absolute -bottom-1 left-0 w-full h-2.5 text-[#2e1065]/40"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M2 8.5C32 3 88 2.5 118 7.5"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </>
                ) : (
                  <>
                    Create{' '}
                    <span className="relative inline-block">
                      Account.
                      <svg
                        viewBox="0 0 140 12"
                        fill="none"
                        className="absolute -bottom-1 left-0 w-full h-2.5 text-[#2e1065]/40"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M2 8.5C38 3 102 2.5 138 7.5"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </>
                )}
              </h1>
              <p className="mt-2 text-sm text-[#534343]">
                {isSignIn
                  ? 'Sign in to access your saved opportunities and application timeline.'
                  : 'Join 120,000+ designers, engineers, and product leaders.'}
              </p>
            </div>

            {submitted ? (
              <div className="mt-6 rounded-2xl border border-[#ebe0e0] bg-[#f5f3ff] p-5 text-sm text-[#2e1065]">
                <p className="font-semibold">
                  {isSignIn ? 'Sign-in preview ready!' : 'Account preview created!'}
                </p>
                <p className="mt-1 text-xs text-[#534343]">
                  Welcome{fullName ? `, ${fullName}` : ''}! This is a frontend demo for{' '}
                  <strong>{email}</strong>.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-4 rounded-full bg-[#3f0d12] px-5 py-2 text-xs font-semibold text-[#fef2f2] transition hover:bg-[#59151c]"
                >
                  Return to Skillora
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {!isSignIn && (
                  <>
                    <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#ebe0e0] bg-[#fef2f2]/50 p-1">
                      <button
                        type="button"
                        onClick={() => setRole('seeker')}
                        className={`rounded-lg py-2 text-xs font-semibold transition ${
                          role === 'seeker'
                            ? 'bg-[#3f0d12] text-[#fef2f2]'
                            : 'text-[#534343] hover:text-[#3f0d12]'
                        }`}
                      >
                        Job Seeker
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole('recruiter')}
                        className={`rounded-lg py-2 text-xs font-semibold transition ${
                          role === 'recruiter'
                            ? 'bg-[#3f0d12] text-[#fef2f2]'
                            : 'text-[#534343] hover:text-[#3f0d12]'
                        }`}
                      >
                        Recruiter &amp; Team
                      </button>
                    </div>

                    <div>
                      <label
                        htmlFor="auth-fullname"
                        className="block text-sm font-semibold text-[#3f0d12]"
                      >
                        Full name
                      </label>
                      <div className="relative mt-1.5">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#534343]" />
                        <input
                          id="auth-fullname"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Priya Sharma"
                          className="w-full rounded-xl border border-[#d8c1c1] bg-[#fffbff] py-3 pl-10 pr-4 text-sm text-[#3f0d12] placeholder:text-[#534343]/70 focus:border-[#3f0d12] focus:outline-none focus:ring-2 focus:ring-[#3f0d12]/10"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="auth-secondary"
                        className="block text-sm font-semibold text-[#3f0d12]"
                      >
                        {isRecruiterSignUp ? 'Company / Studio name' : 'Primary craft / role'}
                      </label>
                      <div className="relative mt-1.5">
                        {isRecruiterSignUp ? (
                          <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#534343]" />
                        ) : (
                          <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#534343]" />
                        )}
                        <input
                          id="auth-secondary"
                          type="text"
                          value={secondaryField}
                          onChange={(e) => setSecondaryField(e.target.value)}
                          placeholder={
                            isRecruiterSignUp
                              ? 'e.g. Looma Studio'
                              : 'e.g. Product Designer, Frontend Engineer'
                          }
                          className="w-full rounded-xl border border-[#d8c1c1] bg-[#fffbff] py-3 pl-10 pr-4 text-sm text-[#3f0d12] placeholder:text-[#534343]/70 focus:border-[#3f0d12] focus:outline-none focus:ring-2 focus:ring-[#3f0d12]/10"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-sm font-semibold text-[#3f0d12]"
                  >
                    Email address
                  </label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#534343]" />
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#d8c1c1] bg-[#fffbff] py-3 pl-10 pr-4 text-sm text-[#3f0d12] placeholder:text-[#534343]/70 focus:border-[#3f0d12] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="auth-password"
                      className="block text-sm font-semibold text-[#3f0d12]"
                    >
                      Password
                    </label>
                    {isSignIn && (
                      <button
                        type="button"
                        onClick={() => setSubmitted(true)}
                        className="text-xs font-semibold text-[#2e1065] hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#534343]" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-[#d8c1c1] bg-[#fffbff] py-3 pl-10 pr-11 text-sm text-[#3f0d12] placeholder:text-[#534343]/70 focus:border-[#3f0d12] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#534343] hover:text-[#3f0d12]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isSignIn && (
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-[#534343]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded border-[#d8c1c1] accent-[#3f0d12]"
                    />
                    <span>Keep me signed in for 30 days</span>
                  </label>
                )}

                {authError && (
                  <div className="rounded-xl border border-[#f87171]/60 bg-[#fef2f2] px-3.5 py-2 text-xs font-semibold text-[#3f0d12]">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#3f0d12] py-3 text-sm font-semibold text-[#fef2f2] shadow-xs transition hover:bg-[#59151c]"
                >
                  {isSignIn ? 'Sign In to Skillora' : 'Create Free Account'}
                </button>
              </form>
            )}

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#ebe0e0]" />
              <span className="text-xs font-semibold tracking-[0.3px] text-[#534343]">
                or continue with
              </span>
              <div className="h-px flex-1 bg-[#ebe0e0]" />
            </div>

            {/* Social Sign-In Alternatives */}
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  setEmail('google.user@Skillora.demo');
                  setSubmitted(true);
                }}
                className="flex items-center justify-center gap-2 rounded-full border border-[#d8c1c1] bg-[#fffbff] py-2.5 text-sm font-semibold text-[#3f0d12] transition hover:bg-[#fef2f2]"
              >
                <span>Google</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('linkedin.user@Skillora.demo');
                  setSubmitted(true);
                }}
                className="flex items-center justify-center gap-2 rounded-full border border-[#d8c1c1] bg-[#fffbff] py-2.5 text-sm font-semibold text-[#2e1065] transition hover:bg-[#f5f3ff]"
              >
                <span>LinkedIn</span>
              </button>
            </div>

            {/* Switch Mode */}
            <p className="mt-6 text-center text-sm text-[#534343]">
              {isSignIn ? 'New to Skillora? ' : 'Already have an account? '}
              <button
                type="button"
                onClick={handleSwitch}
                className="font-semibold text-[#3f0d12] underline underline-offset-2"
              >
                {isSignIn ? 'Create Account' : 'Sign In'}
              </button>
            </p>
            </motion.div>
          </section>
        </motion.div>
        </AnimatePresence>
      </main>

      {/* Minimal Auth Footer */}
      <footer className="w-full shrink-0 border-t border-[#ebe0e0]/60 bg-[#fffbff]/60 py-3 text-center">
        <p className="text-xs font-semibold tracking-[0.3px] text-[#534343]">
          © 2026 Skillora Career Journal · Privacy Policy · Terms
        </p>
      </footer>
    </div>
  );
}
