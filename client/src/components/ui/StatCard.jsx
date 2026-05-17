export default function StatCard({ label, value, icon: Icon, accent = 'teal' }) {
  const accents = {
    teal: 'from-teal-500 to-teal-600 shadow-teal-500/25',
    blue: 'from-blue-500 to-blue-600 shadow-blue-500/25',
    amber: 'from-amber-500 to-amber-600 shadow-amber-500/25',
    red: 'from-red-500 to-red-600 shadow-red-500/25',
    navy: 'from-navy to-navy-light shadow-navy/25',
  };

  return (
    <div className="card p-5 animate-fade-in">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-slate-500 text-sm font-medium">{label}</p>
          <p className="text-3xl font-bold text-navy mt-2 tracking-tight">{value ?? 0}</p>
        </div>
        <div
          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${accents[accent] || accents.teal} flex items-center justify-center shadow-lg shrink-0`}
        >
          <Icon className="text-white" size={22} strokeWidth={2} />
        </div>
      </div>
    </div>
  );
}
