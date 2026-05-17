import { useEffect, useState } from 'react';
import { Users, DoorOpen, CreditCard, MessageSquare } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Layout from '../../components/layout/Layout';
import { studentAPI, feeAPI, roomAPI, complaintAPI } from '../../api';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import { CardSkeleton } from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';
import { formatDate } from '../../utils/helpers';

const COLORS = ['#0d9488', '#ef4444', '#f59e0b'];
const statConfig = [
  { key: 'totalStudents', label: 'Total Students', icon: Users, accent: 'blue' },
  { key: 'availableRooms', label: 'Available Rooms', icon: DoorOpen, accent: 'teal' },
  { key: 'pendingFees', label: 'Pending Fees', icon: CreditCard, accent: 'amber' },
  { key: 'openComplaints', label: 'Open Complaints', icon: MessageSquare, accent: 'red' },
];

const chartTooltipStyle = {
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [feeChart, setFeeChart] = useState([]);
  const [roomChart, setRoomChart] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      studentAPI.getStats(),
      feeAPI.getChart(),
      roomAPI.getOccupancy(),
      complaintAPI.getAll({ status: 'open' }),
    ])
      .then(([s, f, r, c]) => {
        setStats(s.data);
        setFeeChart(f.data);
        setRoomChart(r.data);
        setComplaints(c.data.slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Dashboard" subtitle="Overview of your hostel operations">
      {loading ? (
        <CardSkeleton />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          {statConfig.map((s) => (
            <StatCard key={s.key} label={s.label} value={stats?.[s.key]} icon={s.icon} accent={s.accent} />
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <h3 className="font-semibold text-navy mb-1">Fee Collection</h3>
          <p className="text-xs text-slate-500 mb-4">Monthly paid fees</p>
          {feeChart.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-16">No fee data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={feeChart}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Bar dataKey="amount" fill="#0d9488" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
        <Card>
          <h3 className="font-semibold text-navy mb-1">Room Occupancy</h3>
          <p className="text-xs text-slate-500 mb-4">By status</p>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={roomChart} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={2}>
                {roomChart.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={chartTooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card hover={false} padding="p-0" className="overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
          <h3 className="font-semibold text-navy">Recent Open Complaints</h3>
          <p className="text-xs text-slate-500 mt-0.5">Needs attention</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm table-modern">
            <thead>
              <tr>
                <th className="text-left px-6 py-3.5 font-semibold text-slate-600">Title</th>
                <th className="text-left px-6 py-3.5 font-semibold text-slate-600">Student</th>
                <th className="text-left px-6 py-3.5 font-semibold text-slate-600">Priority</th>
                <th className="text-left px-6 py-3.5 font-semibold text-slate-600">Date</th>
              </tr>
            </thead>
            <tbody>
              {complaints.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-slate-400">
                    No open complaints — all clear!
                  </td>
                </tr>
              ) : (
                complaints.map((c) => (
                  <tr key={c._id} className="border-t border-slate-100">
                    <td className="px-6 py-4 font-medium text-navy">{c.title}</td>
                    <td className="px-6 py-4 text-slate-600">{c.studentId?.userId?.name}</td>
                    <td className="px-6 py-4">
                      <Badge status={c.priority} type="priority" />
                    </td>
                    <td className="px-6 py-4 text-slate-500">{formatDate(c.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </Layout>
  );
}
