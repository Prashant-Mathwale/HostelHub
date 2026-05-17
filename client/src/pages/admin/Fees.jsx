import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Download, CheckCircle } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { feeAPI, studentAPI } from '../../api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Badge from '../../components/ui/Badge';
import { MONTHS, formatDate, exportCSV } from '../../utils/helpers';

export default function AdminFees() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const { register, handleSubmit, reset } = useForm();

  const load = async () => {
    setLoading(true);
    const [f, s] = await Promise.all([
      feeAPI.getAll(statusFilter ? { status: statusFilter } : {}),
      studentAPI.getAll({ limit: 100 }),
    ]);
    setFees(f.data);
    setStudents(s.data.students);
    setLoading(false);
  };

  useEffect(() => { load(); }, [statusFilter]);

  const onSubmit = async (data) => {
    try {
      await feeAPI.create({ ...data, amount: Number(data.amount), year: Number(data.year) });
      toast.success('Fee record created');
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const markPaid = async (id) => {
    await feeAPI.update(id, { status: 'paid', paymentMethod: 'online', receiptNumber: `RCP-${Date.now()}` });
    toast.success('Marked as paid');
    load();
  };

  const exportData = () => {
    const rows = [['Student', 'Month', 'Year', 'Amount', 'Status', 'Payment Date'],
      ...fees.map((f) => [
        f.studentId?.userId?.name,
        f.month,
        f.year,
        f.amount,
        f.status,
        f.paymentDate ? formatDate(f.paymentDate) : '',
      ])];
    exportCSV(rows.map((r) => r.join(',')), 'fees-export.csv');
    toast.success('CSV exported');
  };

  return (
    <Layout title="Fee Management">
      <div className="flex flex-wrap gap-4 mb-6">
        <select className="px-3 py-2 rounded-lg border border-slate-200 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="overdue">Overdue</option>
        </select>
        <Button variant="secondary" onClick={exportData}><Download size={16} /> Export CSV</Button>
        <Button onClick={() => { reset({ month: MONTHS[new Date().getMonth()], year: new Date().getFullYear(), amount: 5000, status: 'pending' }); setModal(true); }}><Plus size={16} /> Add Fee</Button>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="text-left px-6 py-3">Student</th>
              <th className="text-left px-6 py-3">Month</th>
              <th className="text-left px-6 py-3">Amount</th>
              <th className="text-left px-6 py-3">Status</th>
              <th className="text-right px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : fees.map((f) => (
              <tr key={f._id} className="border-t border-slate-50">
                <td className="px-6 py-3 font-medium">{f.studentId?.userId?.name}</td>
                <td className="px-6 py-3">{f.month} {f.year}</td>
                <td className="px-6 py-3">₹{f.amount}</td>
                <td className="px-6 py-3"><Badge status={f.status} /></td>
                <td className="px-6 py-3 text-right space-x-2">
                  {f.status !== 'paid' && (
                    <button type="button" onClick={() => markPaid(f._id)} className="text-teal hover:underline text-xs inline-flex items-center gap-1">
                      <CheckCircle size={14} /> Mark Paid
                    </button>
                  )}
                  <button type="button" onClick={() => setDeleteId(f._id)} className="text-red-500 text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title="Add Fee Record">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Student" as="select" {...register('studentId', { required: true })}>
            <option value="">Select student</option>
            {students.map((s) => <option key={s._id} value={s._id}>{s.userId?.name}</option>)}
          </Input>
          <Input label="Month" as="select" {...register('month')}>
            {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
          </Input>
          <Input label="Year" type="number" {...register('year')} />
          <Input label="Amount" type="number" {...register('amount')} />
          <Button type="submit" className="w-full">Create</Button>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => {
        await feeAPI.delete(deleteId);
        toast.success('Deleted');
        setDeleteId(null);
        load();
      }} title="Delete Fee" message="Remove this fee record?" />
    </Layout>
  );
}
