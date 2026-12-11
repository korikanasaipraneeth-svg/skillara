import { FormEvent, useState } from 'react';
import { X, MapPin, CheckCircle2, Briefcase } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { JobItem } from '../data/portalData';

interface JobModalProps {
  job: JobItem | null;
  onClose: () => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
}

export function JobDetailModal({ job, onClose, onOpenAuth }: JobModalProps) {
  const [applied, setApplied] = useState(false);

  if (!job) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#3f0d12]/40 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-modal-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="relative w-full max-w-lg rounded-3xl border border-[#ebe0e0] bg-[#fffbff] p-6 sm:p-8 shadow-xl"
        >
          <button
            type="button"
            onClick={() => {
              setApplied(false);
              onClose();
            }}
            aria-label="Close job details"
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#ebe0e0] text-[#534343] hover:bg-[#fef2f2]"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5f3ff] text-lg font-bold text-[#2e1065]">
              {job.companyInitial}
            </div>
            <div>
              <h3 id="job-modal-title" className="text-xl font-bold text-[#3f0d12]">
                {job.title}
              </h3>
              <p className="text-sm text-[#534343]">
                {job.company} · {job.salary}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#534343]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fef2f2] px-3 py-1">
              <MapPin className="h-3.5 w-3.5" />
              {job.location}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#f5f3ff] px-3 py-1 text-[#2e1065] font-medium">
              <Briefcase className="h-3.5 w-3.5" />
              {job.type}
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#534343]">{job.description}</p>

          <div className="mt-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#3f0d12]">
              Key Requirements
            </h4>
            <ul className="mt-2.5 space-y-2 text-sm text-[#534343]">
              {job.requirements.map((req) => (
                <li key={req} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2e1065]" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7 flex items-center justify-end gap-3 border-t border-[#ebe0e0] pt-5">
            {applied ? (
              <div className="flex w-full items-center justify-between rounded-2xl bg-[#f5f3ff] px-4 py-3 text-sm font-semibold text-[#2e1065]">
                <span>Application preview recorded (demo mode).</span>
                <CheckCircle2 className="h-5 w-5" />
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[#d8c1c1] px-5 py-2.5 text-sm font-semibold text-[#3f0d12]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth('signin');
                  }}
                  className="rounded-full bg-[#3f0d12] px-6 py-2.5 text-sm font-semibold text-[#fef2f2] hover:bg-[#59151c]"
                >
                  Apply Now
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

interface AuthModalProps {
  mode: 'signin' | 'signup' | null;
  onClose: () => void;
  onSwitchMode: (mode: 'signin' | 'signup') => void;
}

export function AuthModal({ mode, onClose, onSwitchMode }: AuthModalProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!mode) return null;

  const isSignIn = mode === 'signin';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3f0d12]/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-md rounded-3xl border border-[#ebe0e0] bg-[#fffbff] p-6 sm:p-8 shadow-xl"
      >
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setEmail('');
            onClose();
          }}
          aria-label="Close authentication modal"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#ebe0e0] text-[#534343] hover:bg-[#fef2f2]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="font-handwritten text-2xl text-[#2e1065]">
          {isSignIn ? 'Pick up right where you left off.' : 'Begin your next chapter.'}
        </p>
        <h3 id="auth-modal-title" className="font-display text-4xl font-bold text-[#3f0d12]">
          {isSignIn ? 'Welcome Back' : 'Create Account'}
        </h3>

        {submitted ? (
          <div className="mt-6 rounded-2xl bg-[#f5f3ff] p-4 text-sm text-[#2e1065]">
            <p className="font-semibold">
              {isSignIn ? 'Sign-in preview ready!' : 'Account preview created!'}
            </p>
            <p className="mt-1 text-xs text-[#534343]">
              This is a frontend landing page demo for <strong>{email}</strong>. No data is
              sent to a server.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-[#3f0d12]">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-[#ebe0e0] bg-[#fef2f2]/40 px-4 py-2.5 text-sm text-[#3f0d12] focus:border-[#3f0d12] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-[#3f0d12]">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-[#ebe0e0] bg-[#fef2f2]/40 px-4 py-2.5 text-sm text-[#3f0d12] focus:border-[#3f0d12] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[#3f0d12] py-3 text-sm font-semibold text-[#fef2f2] transition hover:bg-[#59151c]"
            >
              {isSignIn ? 'Sign In to Skillora' : 'Create Free Account'}
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-xs text-[#534343]">
          {isSignIn ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              onSwitchMode(isSignIn ? 'signup' : 'signin');
            }}
            className="font-bold text-[#3f0d12] underline"
          >
            {isSignIn ? 'Create Account' : 'Sign In'}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
