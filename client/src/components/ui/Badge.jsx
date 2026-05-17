import { statusColors, priorityColors } from '../../utils/helpers';

export default function Badge({ status, type = 'status' }) {
  const colors = type === 'priority' ? priorityColors : statusColors;
  const cls = colors[status] || 'bg-slate-100 text-slate-600';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ring-1 ring-inset ring-black/5 ${cls}`}
    >
      {status?.replace('-', ' ')}
    </span>
  );
}
