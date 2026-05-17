import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { complaintAPI } from '../../api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate } from '../../utils/helpers';

const schema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  category: z.enum(['electrical', 'plumbing', 'furniture', 'other']),
  priority: z.enum(['low', 'medium', 'high']),
});

export default function StudentComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const load = () => complaintAPI.getMy().then((r) => setComplaints(r.data));
  useEffect(() => { load(); }, []);

  const openNew = () => {
    reset({ title: '', description: '', category: 'other', priority: 'medium' });
    setModal('create');
  };

  const openEdit = (c) => {
    reset({ title: c.title, description: c.description, category: c.category, priority: c.priority });
    setModal(c._id);
  };

  const onSubmit = async (data) => {
    try {
      if (modal === 'create') await complaintAPI.create(data);
      else await complaintAPI.update(modal, data);
      toast.success('Complaint saved');
      setModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <Layout title="My Complaints">
      <div className="flex justify-end mb-6">
        <Button onClick={openNew}><Plus size={16} /> File Complaint</Button>
      </div>
      {complaints.length === 0 ? (
        <EmptyState title="No complaints" description="File a complaint when you face any issue" actionLabel="File Complaint" onAction={openNew} />
      ) : (
        <div className="space-y-4">
          {complaints.map((c) => (
            <div key={c._id} className="bg-white rounded-xl border border-slate-100 p-5">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-navy">{c.title}</h3>
                  <p className="text-sm text-slate-500 capitalize">{c.category} · {formatDate(c.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge status={c.status} />
                  {c.status === 'open' && (
                    <>
                      <button type="button" onClick={() => openEdit(c)} className="p-1.5 hover:bg-slate-100 rounded"><Pencil size={14} /></button>
                      <button type="button" onClick={() => setDeleteId(c._id)} className="p-1.5 hover:bg-red-50 rounded text-red-500"><Trash2 size={14} /></button>
                    </>
                  )}
                </div>
              </div>
              <p className="text-sm text-slate-600 mt-2">{c.description}</p>
              {c.adminReply && (
                <div className="mt-3 p-3 bg-teal/5 border border-teal/20 rounded-lg text-sm">
                  <p className="font-medium text-teal text-xs mb-1">Admin Reply</p>
                  {c.adminReply}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'File Complaint' : 'Edit Complaint'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Title" error={errors.title?.message} {...register('title')} />
          <Input label="Category" as="select" {...register('category')}>
            {['electrical', 'plumbing', 'furniture', 'other'].map((c) => <option key={c} value={c}>{c}</option>)}
          </Input>
          <Input label="Priority" as="select" {...register('priority')}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Input>
          <Input label="Description" as="textarea" rows={4} error={errors.description?.message} {...register('description')} />
          <Button type="submit" className="w-full">Submit</Button>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => {
        await complaintAPI.delete(deleteId);
        toast.success('Deleted');
        setDeleteId(null);
        load();
      }} title="Delete Complaint" message="Remove this complaint?" />
    </Layout>
  );
}
