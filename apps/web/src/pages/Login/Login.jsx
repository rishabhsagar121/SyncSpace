import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import SyncPulse from '@/components/brand/SyncPulse';
import CinematicBackground from '@/features/auth/components/CinematicBackground';
import LoginForm from '@/features/auth/components/LoginForm';

export default function Login() {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <CinematicBackground />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <Link to="/" className="flex items-center gap-2.5">
            <SyncPulse size={34} />
            <span className="font-display text-4xl font-extrabold tracking-tight text-paper">
              Sync<span className="text-ember">Space</span>
            </span>
          </Link>
          <p className="text-[11px] font-semibold tracking-[0.3em] text-paper/80">
            WATCH · LISTEN · CHAT · TOGETHER
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-[#111111]/90 p-7 shadow-card backdrop-blur-sm sm:p-9">
          <h1 className="text-center font-display text-3xl font-bold text-paper">Welcome Back</h1>
          <p className="mt-1 text-center text-sm text-paper-muted">Sign in to your SyncSpace account</p>
          <div className="mt-6">
            <LoginForm />
          </div>
        </div>
      </motion.div>
    </main>
  );
}