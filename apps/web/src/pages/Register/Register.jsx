import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Headphones, MessageCircle, MonitorPlay, Video } from 'lucide-react';
import Button from '@/components/ui/Button';
import SyncPulse from '@/components/brand/SyncPulse';
import CinematicBackground from '@/features/auth/components/CinematicBackground';
import RegisterForm from '@/features/auth/components/RegisterForm';

const HIGHLIGHTS = [
  { icon: MonitorPlay, label: 'Watch Together' },
  { icon: Headphones, label: 'Listen Together' },
  { icon: Video, label: 'Video & Voice' },
  { icon: MessageCircle, label: 'Rooms & Chat' },
];

export default function Register() {
  return (
    <main className="relative flex min-h-screen flex-col">
      <CinematicBackground />

      <header className="flex items-center justify-between px-5 py-5 sm:px-10">
        <Link to="/" className="flex items-center gap-2.5">
          <SyncPulse size={28} />
          <span className="font-display text-2xl font-extrabold tracking-tight text-paper">
            Sync<span className="text-ember">Space</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-paper sm:inline">Already have an account?</span>
          <Link to="/login">
            <Button variant="secondary" size="sm" className="border-ember text-ember hover:bg-ember hover:text-white">
              Log In
            </Button>
          </Link>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 pb-12 pt-2 sm:px-10 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="hidden lg:block"
        >
          <h1 className="font-display text-6xl font-extrabold leading-[1.05] tracking-tight text-paper">
            Watch. Listen. Connect.
            <br />
            <span className="text-ember">Together.</span>
          </h1>
          <div className="mt-5 h-0.5 w-24 bg-ember" />
          <p className="mt-6 max-w-md text-lg text-paper-muted">
            Create rooms, watch movies, listen to music, chat, and hang out with your friends in real time.
          </p>

          <div className="mt-10 flex max-w-xl divide-x divide-border rounded-xl border border-border bg-black/40">
            {HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-1 flex-col items-center gap-2 px-3 py-4 text-center">
                <Icon className="h-6 w-6 text-paper" />
                <span className="text-xs font-medium text-paper">{label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="mx-auto w-full max-w-md"
        >
          <div className="rounded-2xl border border-border bg-[#111111]/90 p-7 shadow-card backdrop-blur-sm sm:p-8">
            <h2 className="text-center font-display text-2xl font-bold text-paper">Create your SyncSpace account</h2>
            <p className="mt-1 text-center text-sm text-paper-muted">
              Join a space where entertainment is better together.
            </p>
            <div className="mt-6">
              <RegisterForm />
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}