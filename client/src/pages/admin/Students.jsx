import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, Eye } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { studentAPI, roomAPI } from '../../api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { TableSkeleton } from '../../components/ui/Skeleton';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6).optional(),
  phone: z.string().optional(),
  course: z.string().min(1),
  year: z.coerce.number().min(1).max(6),
  roomId: z.string().optional(),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
});

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [viewStudent, setViewStudent] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const load = async () => {
    setLoading(true);
    try {
      const [s, r] = await Promise.all([
        studentAPI.getAll({ search, limit: 50 }),
        roomAPI.getAll({ status: 'available' }),
      ]);
      setStudents(s.data.students);
      setRooms(r.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search]);

  const openCreate = () => {
    reset({ name: '', email: '', password: 'student123', phone: '', course: '', year: 1, roomId: '', guardianName: '', guardianPhone: '' });
    setModal('create');
  };

  const openEdit = (s) => {
    reset({
      name: s.userId?.name,
      email: s.userId?.email,
      phone: s.userId?.phone,
      course: s.course,
      year: s.year,
      roomId: s.roomId?._id || '',
      guardianName: s.guardianName,
      guardianPhone: s.guardianPhone,
    });
    setModal(s._id);
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (modal === 'create') {
        await studentAPI.create(data);
        toast.success('Student added');
      } else {
        await studentAPI.update(modal, data);
        toast.success('Student updated');
      }
      setModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      await studentAPI.delete(deleteId);
      toast.success('Student removed');
      setDeleteId(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout title="Student Management">
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal/30"
            placeholder="Search by name, email, or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button onClick={openCreate}><Plus size={18} /> Add Student</Button>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? <div className="p-6"><TableSkeleton /></div> : students.length === 0 ? (
          <EmptyState title="No students" description="Add your first student to get started" actionLabel="Add Student" onAction={openCreate} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="text-left px-6 py-3">Name</th>
                  <th className="text-left px-6 py-3">Email</th>
                  <th className="text-left px-6 py-3">Course</th>
                  <th className="text-left px-6 py-3">Room</th>
                  <th className="text-left px-6 py-3">Fee Status</th>
                  <th className="text-right px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s._id} className="border-t border-slate-50 hover:bg-slate-50/50">
                    <td className="px-6 py-3 font-medium text-navy">{s.userId?.name}</td>
                    <td className="px-6 py-3">{s.userId?.email}</td>
                    <td className="px-6 py-3">{s.course} (Y{s.year})</td>
                    <td className="px-6 py-3">{s.roomId?.roomNumber || '—'}</td>
                    <td className="px-6 py-3"><Badge status={s.feeStatus} /></td>
                    <td className="px-6 py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setViewStudent(s)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><Eye size={16} /></button>
                        <button type="button" onClick={() => openEdit(s)} className="p-1.5 rounded-lg hover:bg-slate-100 text-teal"><Pencil size={16} /></button>
                        <button type="button" onClick={() => setDeleteId(s._id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'Add Student' : 'Edit Student'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Name" error={errors.name?.message} {...register('name')} />
          <Input label="Email" type="email" error={errors.email?.message} {...register('email')} disabled={modal !== 'create'} />
          {modal === 'create' && <Input label="Password" type="password" error={errors.password?.message} {...register('password')} />}
          <Input label="Phone" {...register('phone')} />
          <Input label="Course" error={errors.course?.message} {...register('course')} />
          <Input label="Year" type="number" error={errors.year?.message} {...register('year')} />
          <Input label="Room" as="select" {...register('roomId')}>
            <option value="">No room</option>
            {rooms.map((r) => <option key={r._id} value={r._id}>{r.roomNumber} ({r.type})</option>)}
          </Input>
          <Input label="Guardian Name" {...register('guardianName')} />
          <Input label="Guardian Phone" {...register('guardianPhone')} />
          <Button type="submit" className="sm:col-span-2" loading={submitting}>{modal === 'create' ? 'Add' : 'Save'}</Button>
        </form>
      </Modal>
      <Modal open={!!viewStudent} onClose={() => setViewStudent(null)} title="Student Profile">
        {viewStudent && (
          <div className="space-y-3 text-sm">
            <p><span className="text-slate-500">Name:</span> <strong>{viewStudent.userId?.name}</strong></p>
            <p><span className="text-slate-500">Email:</span> {viewStudent.userId?.email}</p>
            <p><span className="text-slate-500">Course:</span> {viewStudent.course}, Year {viewStudent.year}</p>
            <p><span className="text-slate-500">Room:</span> {viewStudent.roomId?.roomNumber || 'Unassigned'}</p>
            <p><span className="text-slate-500">Guardian:</span> {viewStudent.guardianName} ({viewStudent.guardianPhone})</p>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Student" message="This will remove the student and vacate their room." loading={submitting} />
    </Layout>
  );
}
