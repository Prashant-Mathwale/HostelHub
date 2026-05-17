import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-[45%] auth-panel flex-col justify-center px-14 xl:px-20 text-white relative z-0">
        <div className="relative z-10 max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal to-teal-dark flex items-center justify-center mb-10 shadow-xl shadow-teal/30">
            <Building2 size={32} />
          </div>
          <h1 className="text-4xl xl:text-5xl font-bold mb-5 tracking-tight">HostelHub</h1>
          <p className="text-slate-300 text-lg leading-relaxed mb-8">
            Manage rooms, fees, complaints, and mess — built for hostel admins and residents.
          </p>
          <ul className="space-y-3 text-sm text-slate-400">
            {['Room & occupancy tracking', 'Fee management', 'Complaint resolution', 'Weekly mess menus'].map(
              (item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal" />
                  {item}
                </li>
              )
            )}
          </ul>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-slate-50">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal to-teal-dark flex items-center justify-center shadow-lg">
              <Building2 className="text-white" size={22} />
            </div>
            <Link to="/" className="font-bold text-navy text-xl">HostelHub</Link>
          </div>
          <div className="card-flat p-8 sm:p-10">
            <h2 className="text-2xl font-bold text-navy mb-1">{title}</h2>
            <p className="text-slate-500 text-sm mb-8">{subtitle}</p>
            {children}
            {footer && <div className="mt-6">{footer}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
