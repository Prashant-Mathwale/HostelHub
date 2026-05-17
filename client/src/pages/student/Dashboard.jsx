import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, CreditCard, MessageSquare, UtensilsCrossed, ArrowRight } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useAuth } from '../../context/AuthContext';
import { feeAPI, complaintAPI, messAPI } from '../../api';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import { DAYS } from '../../utils/helpers';

function DashCard({ icon: Icon, title, children, link, linkText, accent = 'white', className = '' }) {
  const isGradient = accent === 'gradient';
  return (
    <Card className={`flex flex-col h-full ${isGradient ? '!bg-gradient-to-br from-navy via-navy-light to-navy text-white border-0' : ''} ${className}`}>
      <Icon className={`mb-4 ${isGradient ? 'text-teal-light' : 'text-teal'}`} size={28} strokeWidth={1.75} />
      <h3 className={`font-semibold text-lg mb-2 ${isGradient ? 'text-white' : 'text-navy'}`}>{title}</h3>
      <div className="flex-1">{children}</div>
      {link && (
        <Link
          to={link}
          className={`inline-flex items-center gap-1.5 text-sm font-semibold mt-4 group ${
            isGradient ? 'text-teal-light hover:text-white' : 'text-teal hover:text-teal-dark'
          }`}
        >
          {linkText} <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
        </Link>
      )}
    </Card>
  );
}

export default function StudentDashboard() {
  const { student, user } = useAuth();
  const [fees, setFees] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [mess, setMess] = useState(null);

  useEffect(() => {
    feeAPI.getMy().then((r) => setFees(r.data));
    complaintAPI.getMy().then((r) => setComplaints(r.data.slice(0, 3)));
    messAPI.getCurrent().then((r) => setMess(r.data));
  }, []);

  const pendingFee = fees.find((f) => f.status !== 'paid');
  const latestComplaint = complaints[0];
  const today = DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
  const todayMeals = mess?.schedule?.[today];

  return (
    <Layout title={`Welcome back, ${user?.name?.split(' ')[0]}`} subtitle="Here's your hostel overview">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DashCard icon={Home} title="My Room" link="/student/room" linkText="View details" accent="gradient">
          {student?.roomId ? (
            <>
              <p className="text-4xl font-bold tracking-tight">Room {student.roomId.roomNumber}</p>
              <p className="text-slate-300 text-sm mt-2">
                Floor {student.roomId.floor} · {student.roomId.type}
              </p>
            </>
          ) : (
            <p className="text-slate-300">No room assigned yet. Contact admin.</p>
          )}
        </DashCard>

        <DashCard icon={CreditCard} title="Fee Status" link="/student/fees" linkText="View history">
          {pendingFee ? (
            <>
              <p className="text-3xl font-bold text-navy">₹{pendingFee.amount.toLocaleString('en-IN')}</p>
              <p className="text-sm text-slate-500 mt-1">
                {pendingFee.month} {pendingFee.year}
              </p>
              <div className="mt-3">
                <Badge status={pendingFee.status} />
              </div>
            </>
          ) : (
            <p className="text-emerald-600 font-semibold flex items-center gap-2">✓ All fees paid</p>
          )}
        </DashCard>

        <DashCard icon={MessageSquare} title="Latest Complaint" link="/student/complaints" linkText="Manage complaints">
          {latestComplaint ? (
            <>
              <p className="font-medium text-navy">{latestComplaint.title}</p>
              <div className="mt-2">
                <Badge status={latestComplaint.status} />
              </div>
              {latestComplaint.adminReply && (
                <p className="text-xs text-slate-600 mt-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                  {latestComplaint.adminReply}
                </p>
              )}
            </>
          ) : (
            <p className="text-slate-400 text-sm">No complaints filed</p>
          )}
        </DashCard>

        <DashCard icon={UtensilsCrossed} title="Today's Mess" link="/student/mess" linkText="Full week menu">
          {todayMeals ? (
            <ul className="space-y-2 text-sm">
              {[
                ['Breakfast', todayMeals.breakfast],
                ['Lunch', todayMeals.lunch],
                ['Dinner', todayMeals.dinner],
              ].map(([meal, item]) => (
                <li key={meal} className="flex justify-between gap-2 text-slate-600">
                  <span className="text-slate-400">{meal}</span>
                  <span className="font-medium text-navy text-right">{item || '—'}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-400 text-sm">Menu not available</p>
          )}
        </DashCard>
      </div>
    </Layout>
  );
}
