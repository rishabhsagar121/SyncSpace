import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Headphones, MonitorPlay, Users } from 'lucide-react';
import Button from '@/components/ui/Button';
import SyncPulse from '@/components/brand/SyncPulse';
import CinematicBackground from '@/features/auth/components/CinematicBackground';

const FEATURES = [
  {
    icon: MonitorPlay,
    title: 'Watch together',
    desc: 'YouTube links or a movie from one computer: everyone watches in sync and anyone can press play, pause or skip.',
  },
  {
    icon: Headphones,
    title: 'Listen together',
    desc: 'Search songs, build a shared queue and keep the music in step for everyone in the room.',
  },
  {
    icon: Users,
    title: 'Stay in the room',
    desc: 'Voice, video and chat run right alongside whatever you are sharing.',
  },
];

const STEPS = [
  {
    n: '01',
    title: 'Start a room',
    desc: 'Choose YouTube, music or a local movie. Set your room to public, private, or password-protected.',
  },
  {
    n: '02',
    title: 'Share the code',
    desc: 'Copy your room code or invite friends directly from your friends list with one click.',
  },
  {
    n: '03',
    title: 'Enjoy in sync',
    desc: 'Play, pause, seek, chat, and talk over voice in real time, perfectly synchronized for everyone.',
  },
];

export default function Landing() {
  const navigate = useNavigate();

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <main className="relative min-h-screen overflow-hidden">
      <CinematicBackground />

      <nav className="relative z-10 flex items-center justify-between px-5 py-5 md:px-12">
        <div className="flex items-center gap-2.5">
          <SyncPulse size={28} />
          <span className="font-display text-2xl font-extrabold tracking-tight text-paper">
            Sync<span className="text-ember">Space</span>
          </span>
        </div>
        <div className="hidden items-center gap-8 text-sm text-paper md:flex">
          <a href="#features" className="hover:text-ember">
            Features
          </a>
          <a href="#how" className="hover:text-ember">
            How it works
          </a>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => navigate('/login')}>
            Log in
          </Button>
          <Button size="sm" onClick={() => navigate('/register')}>
            Get Started
          </Button>
        </div>
      </nav>

      <section className="relative mx-auto flex max-w-4xl flex-col items-center px-6 pb-20 pt-24 text-center md:pt-36">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl"
        >
          Watch, Listen, Chat
          <br />
          <span className="text-ember">Together</span> in Real Time
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="mt-6 max-w-xl text-lg text-paper-muted"
        >
          Create rooms, watch movies, listen to music, and hang out with your friends, all in one place.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="mt-9 flex flex-wrap justify-center gap-3"
        >
          <Button size="lg" onClick={() => navigate('/register')}>
            Get Started <ArrowRight className="h-4 w-4" />
          </Button>
          <Button size="lg" variant="secondary" onClick={() => scrollTo('how')}>
            Learn More
          </Button>
        </motion.div>
      </section>

      <section id="features" className="relative mx-auto grid max-w-5xl gap-5 px-6 py-16 md:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-2xl border border-border bg-[#111111]/90 p-6 backdrop-blur-sm transition-colors hover:border-border-strong"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-ember">
              <Icon className="h-5 w-5 text-white" />
            </div>
            <h3 className="font-display text-lg font-bold text-paper">{title}</h3>
            <p className="mt-2 text-sm text-paper-muted">{desc}</p>
          </div>
        ))}
      </section>

      <section id="how" className="relative mx-auto max-w-5xl px-6 pb-28 pt-10">
        <div className="mb-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-ember">Simple & fast</span>
          <h2 className="mt-2 font-display text-3xl font-extrabold md:text-4xl">How it works</h2>
          <p className="mt-3 text-paper-muted">Get your watch party running in less than 30 seconds.</p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map(({ n, title, desc }) => (
            <div key={n} className="rounded-2xl border border-border bg-[#111111]/90 p-6 backdrop-blur-sm">
              <span className="font-mono text-2xl font-bold text-ember">{n}</span>
              <h3 className="mt-3 font-display text-lg font-bold text-paper">{title}</h3>
              <p className="mt-2 text-sm text-paper-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}