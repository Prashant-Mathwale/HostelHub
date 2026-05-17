import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Users } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { roomAPI } from '../../api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { roomStatusColors } from '../../utils/helpers';

export default function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [detail, setDetail] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const load = async () => {
    setLoading(true);
    const { data } = await roomAPI.getAll();
    setRooms(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openForm = (room = null) => {
    reset(room || { roomNumber: '', floor: 1, type: 'double', capacity: 2, amenities: 'WiFi, Fan', pricePerMonth: 6000, status: 'available' });
    setModal(room?._id || 'create');
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    const payload = {
      ...data,
      floor: Number(data.floor),
      capacity: Number(data.capacity),
      pricePerMonth: Number(data.pricePerMonth),
      amenities: data.amenities.split(',').map((a) => a.trim()),
    };
    try {
      if (modal === 'create') await roomAPI.create(payload);
      else await roomAPI.update(modal, payload);
      toast.success('Room saved');
      setModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (room) => {
    const next = room.status === 'maintenance' ? 'available' : 'maintenance';
    await roomAPI.update(room._id, { status: next });
    toast.success('Status updated');
    load();
  };

  return (
    <Layout title="Room Management">
      <div className="flex justify-end mb-6">
        <Button onClick={() => openForm()}><Plus size={18} /> Add Room</Button>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-40 bg-slate-200 animate-pulse rounded-2xl" />)}
        </div>
      ) : rooms.length === 0 ? (
        <EmptyState title="No rooms" description="Create rooms to assign students" actionLabel="Add Room" onAction={() => openForm()} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {rooms.map((room) => (
            <div
              key={room._id}
              className={`rounded-2xl border-2 p-5 cursor-pointer transition-all hover:shadow-md ${roomStatusColors[room.status]}`}
              onClick={() => setDetail(room)}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="text-2xl font-bold text-navy">{room.roomNumber}</p>
                  <p className="text-xs text-slate-500">Floor {room.floor} · {room.type}</p>
                </div>
                <Badge status={room.status} />
              </div>
              <p className="text-sm text-slate-600 mb-2">{room.occupiedCount}/{room.capacity} occupied</p>
              <p className="text-teal font-semibold">₹{room.pricePerMonth}/mo</p>
              <div className="flex gap-2 mt-4" onClick={(e) => e.stopPropagation()}>
                <button type="button" onClick={() => openForm(room)} className="p-1.5 rounded-lg bg-white/80 hover:bg-white"><Pencil size={14} /></button>
                <button type="button" onClick={() => toggleStatus(room)} className="text-xs px-2 py-1 rounded bg-white/80">Toggle</button>
                <button type="button" onClick={() => setDeleteId(room._id)} className="p-1.5 rounded-lg bg-white/80 text-red-500"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'Add Room' : 'Edit Room'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Room Number" {...register('roomNumber', { required: true })} />
          <Input label="Floor" type="number" {...register('floor')} />
          <Input label="Type" as="select" {...register('type')}>
            <option value="single">Single</option>
            <option value="double">Double</option>
            <option value="triple">Triple</option>
          </Input>
          <Input label="Capacity" type="number" {...register('capacity')} />
          <Input label="Price/Month" type="number" {...register('pricePerMonth')} />
          <Input label="Amenities (comma-separated)" {...register('amenities')} />
          <Input label="Status" as="select" {...register('status')}>
            <option value="available">Available</option>
            <option value="full">Full</option>
            <option value="maintenance">Maintenance</option>
          </Input>
          <Button type="submit" className="w-full" loading={submitting}>Save</Button>
        </form>
      </Modal>
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Room ${detail?.roomNumber}`}>
        {detail && (
          <div>
            <p className="text-sm text-slate-500 mb-4">Amenities: {detail.amenities?.join(', ')}</p>
            <h4 className="font-medium text-navy mb-2 flex items-center gap-2"><Users size={16} /> Occupants</h4>
            {detail.assignedStudents?.length === 0 ? (
              <p className="text-slate-400 text-sm">No students assigned</p>
            ) : (
              <ul className="space-y-2">
                {detail.assignedStudents.map((s) => (
                  <li key={s._id} className="p-3 bg-slate-50 rounded-lg text-sm">
                    {s.userId?.name} — {s.course}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => {
        setSubmitting(true);
        try { await roomAPI.delete(deleteId); toast.success('Deleted'); setDeleteId(null); load(); }
        catch (e) { toast.error(e.response?.data?.message); }
        finally { setSubmitting(false); }
      }} title="Delete Room" message="This cannot be undone." loading={submitting} />
    </Layout>
  );
}
