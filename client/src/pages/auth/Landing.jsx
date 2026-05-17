import { Link } from 'react-router-dom';
import { Building2, Shield, GraduationCap, ArrowRight, Sparkles } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen landing-mesh flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-teal/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      <header className="relative z-10 px-6 py-6 flex items-center justify-between max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal to-teal-dark flex items-center justify-center shadow-lg shadow-teal/30">
            <Building2 className="text-white" size={26} />
          </div>
          <div>
            <span className="text-white font-bold text-xl block">HostelHub</span>
            <span className="text-slate-400 text-xs">Management System</span>
          </div>
        </div>
        <Link
          to="/register"
          className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-teal-light hover:text-white transition-colors"
        >
          <Sparkles size={16} /> New student?
        </Link>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pb-20 pt-4">
        <p className="text-teal-light text-sm font-semibold tracking-wide uppercase mb-4">Welcome</p>
        <h1 className="text-4xl md:text-6xl font-bold text-white text-center mb-5 tracking-tight max-w-3xl">
          Your hostel,{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-light to-teal">
            simplified
          </span>
        </h1>
        <p className="text-slate-300 text-center max-w-xl mb-14 text-lg leading-relaxed">
          Choose your portal. Admins run operations; students manage room, fees, and daily hostel life.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">
          <Link
            to="/login/admin"
            className="group card p-8 hover:-translate-y-1 border-0 ring-1 ring-slate-200/50"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-navy to-navy-light flex items-center justify-center mb-6 shadow-lg group-hover:scale-105 transition-transform">
              <Shield className="text-teal-light" size={28} />
            </div>
            <h2 className="text-xl font-bold text-navy mb-2">Admin Portal</h2>
            <p className="text-slate-500 text-sm mb-6 leading-relaxed">
              Students, rooms, fees, complaints, and mess — full control in one dashboard.
            </p>
            <span className="inline-flex items-center gap-2 text-teal font-semibold text-sm group-hover:gap-3 transition-all">
              Admin sign in <ArrowRight size={16} />
            </span>
          </Link>

          <Link
            to="/login/student"
            className="group card p-8 hover:-translate-y-1 border-0 ring-1 ring-slate-200/50"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal/20 to-teal/5 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform">
              <GraduationCap className="text-teal" size={28} />
            </div>
            <h2 className="text-xl font-bold text-navy mb-2">Student Portal</h2>
            <p className="text-slate-500 text-sm mb-6 leading-relaxed">
              Room details, fee history, complaints, and this week&apos;s mess menu.
            </p>
            <span className="inline-flex items-center gap-2 text-teal font-semibold text-sm group-hover:gap-3 transition-all">
              Student sign in <ArrowRight size={16} />
            </span>
          </Link>
        </div>

        <p className="mt-12 text-slate-400 text-sm">
          New student?{' '}
          <Link to="/register" className="text-teal-light font-semibold hover:text-white transition-colors">
            Create an account →
          </Link>
        </p>
      </main>
    </div>
  );
}
