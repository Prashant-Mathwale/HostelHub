import { Users, Wifi } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useAuth } from '../../context/AuthContext';
import EmptyState from '../../components/ui/EmptyState';

export default function StudentRoom() {
  const { student } = useAuth();
  const room = student?.roomId;

  if (!room) {
    return (
      <Layout title="My Room">
        <EmptyState title="No room assigned" description="Contact admin to get a room assignment" />
      </Layout>
    );
  }

  const roommates = room.assignedStudents?.filter(
    (s) => s._id.toString() !== student._id.toString()
  ) || [];

  return (
    <Layout title="My Room">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-navy to-teal/80 rounded-2xl p-8 text-white">
          <p className="text-teal-200 text-sm">Your Room</p>
          <p className="text-5xl font-bold mt-2">{room.roomNumber}</p>
          <p className="mt-2 text-slate-200">Floor {room.floor} · {room.type} · ₹{room.pricePerMonth}/month</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h3 className="font-semibold text-navy mb-4 flex items-center gap-2"><Wifi size={18} className="text-teal" /> Amenities</h3>
          <ul className="flex flex-wrap gap-2">
            {room.amenities?.map((a) => (
              <li key={a} className="px-3 py-1.5 bg-teal/10 text-teal rounded-full text-sm">{a}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-6 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="font-semibold text-navy mb-4 flex items-center gap-2"><Users size={18} className="text-teal" /> Roommates</h3>
        <p className="text-slate-500 text-sm">Room occupancy: {room.occupiedCount}/{room.capacity}</p>
        
        {room.capacity > 1 ? (
          <div className="mt-4">
            {roommates.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-3">
                {roommates.map((r) => (
                  <div key={r._id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col gap-1.5 shadow-sm">
                    <p className="font-semibold text-navy text-base">{r.userId?.name || 'Roommate'}</p>
                    <div className="text-xs text-slate-600 space-y-1.5 mt-1">
                      <p className="flex items-center gap-1.5"><span className="font-semibold text-slate-400">Email:</span> {r.userId?.email || '—'}</p>
                      <p className="flex items-center gap-1.5"><span className="font-semibold text-slate-400">Phone:</span> {r.userId?.phone || '—'}</p>
                      <p className="flex items-center gap-1.5"><span className="font-semibold text-slate-400">Course:</span> {r.course} (Year {r.year})</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-sm italic mt-4">No roommates assigned to this room yet.</p>
            )}
          </div>
        ) : (
          <p className="text-slate-400 text-sm italic mt-4">This is a single occupancy room.</p>
        )}
      </div>
    </Layout>
  );
}
