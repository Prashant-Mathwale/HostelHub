import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout';
import { complaintAPI } from '../../api';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { formatDate } from '../../utils/helpers';

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [filters, setFilters] = useState({ status: '', category: '' });
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const [status, setStatus] = useState('open');
  const [deleteId, setDeleteId] = useState(null);

  const load = async () => {
    const { data } = await complaintAPI.getAll(filters);
    setComplaints(data);
  };

  useEffect(() => { load(); }, [filters]);

  const openDetail = (c) => {
    setSelected(c);
    setReply(c.adminReply || '');
    setStatus(c.status);
  };

  const save = async () => {
    await complaintAPI.update(selected._id, { adminReply: reply, status });
    toast.success('Complaint updated');
    setSelected(null);
    load();
  };

  return (
    <Layout title="Complaints">
      <div className="flex gap-4 mb-6">
        <select className="px-3 py-2 rounded-lg border text-sm" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All status</option>
          <option value="open">Open</option>
          <option value="in-progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
        <select className="px-3 py-2 rounded-lg border text-sm" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All categories</option>
          {['electrical', 'plumbing', 'furniture', 'other'].map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="space-y-3">
        {complaints.map((c) => (
          <div key={c._id} className="bg-white rounded-xl border border-slate-100 p-5 hover:shadow-sm cursor-pointer" onClick={() => openDetail(c)}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-navy">{c.title}</h3>
                <p className="text-sm text-slate-500 mt-1">{c.studentId?.userId?.name} · {c.category}</p>
              </div>
              <div className="flex gap-2">
                <Badge status={c.priority} type="priority" />
                <Badge status={c.status} />
              </div>
            </div>
            <p className="text-sm text-slate-600 mt-2 line-clamp-2">{c.description}</p>
            <p className="text-xs text-slate-400 mt-2">{formatDate(c.createdAt)}</p>
          </div>
        ))}
      </div>
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.title} size="lg">
        {selected && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">{selected.description}</p>
            <Input label="Status" as="select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </Input>
            <label className="block text-sm font-medium text-slate-700">Admin Reply</label>
            <textarea
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal/30"
              rows={4}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
            />
            <div className="flex gap-3">
              <Button onClick={save}>Save</Button>
              <Button variant="danger" onClick={() => setDeleteId(selected._id)}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => {
        await complaintAPI.delete(deleteId);
        toast.success('Deleted');
        setSelected(null);
        setDeleteId(null);
        load();
      }} title="Delete Complaint" message="Remove this complaint permanently?" />
    </Layout>
  );
}
