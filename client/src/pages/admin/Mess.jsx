import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { messAPI } from '../../api';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { DAYS } from '../../utils/helpers';
import { formatDate } from '../../utils/helpers';

const emptyDay = () => ({ breakfast: '', lunch: '', dinner: '' });
const emptySchedule = () =>
  Object.fromEntries(DAYS.map((d) => [d, emptyDay()]));

export default function AdminMess() {
  const [menus, setMenus] = useState([]);
  const [form, setForm] = useState({ weekStartDate: '', schedule: emptySchedule(), specialMeal: '' });
  const [modal, setModal] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const load = async () => {
    const { data } = await messAPI.getAll();
    setMenus(data);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm({ weekStartDate: new Date().toISOString().split('T')[0], schedule: emptySchedule(), specialMeal: '' });
    setModal('create');
  };

  const openEdit = (m) => {
    setForm({
      weekStartDate: m.weekStartDate?.split('T')[0],
      schedule: m.schedule,
      specialMeal: m.specialMeal || '',
    });
    setModal(m._id);
  };

  const updateMeal = (day, meal, value) => {
    setForm((f) => ({
      ...f,
      schedule: { ...f.schedule, [day]: { ...f.schedule[day], [meal]: value } },
    }));
  };

  const save = async () => {
    try {
      const payload = { ...form, weekStartDate: new Date(form.weekStartDate) };
      if (modal === 'create') await messAPI.create(payload);
      else await messAPI.update(modal, payload);
      toast.success('Menu saved');
      setModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <Layout title="Mess Management">
      <div className="flex justify-end mb-6">
        <Button onClick={openCreate}><Plus size={16} /> Create Weekly Menu</Button>
      </div>
      <div className="space-y-6">
        {menus.map((menu) => (
          <div key={menu._id} className="bg-white rounded-2xl border border-slate-100 p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-navy">Week of {formatDate(menu.weekStartDate)}</h3>
              <div className="flex gap-2">
                <button type="button" onClick={() => openEdit(menu)} className="p-2 rounded-lg hover:bg-slate-100 text-teal"><Pencil size={16} /></button>
                <button type="button" onClick={() => setDeleteId(menu._id)} className="p-2 rounded-lg hover:bg-red-50 text-red-500"><Trash2 size={16} /></button>
              </div>
            </div>
            {menu.specialMeal && <p className="text-sm text-teal mb-4">Special: {menu.specialMeal}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {DAYS.map((day) => (
                <div key={day} className="bg-slate-50 rounded-xl p-3">
                  <p className="font-medium text-navy capitalize text-sm mb-2">{day}</p>
                  <p className="text-xs text-slate-500">B: {menu.schedule[day]?.breakfast || '—'}</p>
                  <p className="text-xs text-slate-500">L: {menu.schedule[day]?.lunch || '—'}</p>
                  <p className="text-xs text-slate-500">D: {menu.schedule[day]?.dinner || '—'}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Modal open={!!modal} onClose={() => setModal(null)} title="Weekly Menu" size="xl">
        <div className="space-y-4">
          <label className="block text-sm font-medium">Week Start Date</label>
          <input type="date" className="w-full border rounded-lg px-3 py-2 text-sm" value={form.weekStartDate} onChange={(e) => setForm({ ...form, weekStartDate: e.target.value })} />
          <input className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Special meal (optional)" value={form.specialMeal} onChange={(e) => setForm({ ...form, specialMeal: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
            {DAYS.map((day) => (
              <div key={day} className="border rounded-xl p-3">
                <p className="font-medium capitalize mb-2">{day}</p>
                {['breakfast', 'lunch', 'dinner'].map((meal) => (
                  <input
                    key={meal}
                    className="w-full border rounded px-2 py-1 text-xs mb-1"
                    placeholder={meal}
                    value={form.schedule[day]?.[meal] || ''}
                    onChange={(e) => updateMeal(day, meal, e.target.value)}
                  />
                ))}
              </div>
            ))}
          </div>
          <Button onClick={save} className="w-full">Save Menu</Button>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => {
        await messAPI.delete(deleteId);
        toast.success('Deleted');
        setDeleteId(null);
        load();
      }} title="Delete Menu" message="Remove this weekly menu?" />
    </Layout>
  );
}
