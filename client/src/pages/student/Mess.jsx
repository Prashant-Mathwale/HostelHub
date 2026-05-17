import { useEffect, useState } from 'react';
import { Coffee, Sun, Moon } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { messAPI } from '../../api';
import { DAYS } from '../../utils/helpers';
import EmptyState from '../../components/ui/EmptyState';

const mealIcons = { breakfast: Coffee, lunch: Sun, dinner: Moon };

export default function StudentMess() {
  const [menu, setMenu] = useState(null);

  useEffect(() => {
    messAPI.getCurrent().then((r) => setMenu(r.data));
  }, []);

  if (!menu) {
    return (
      <Layout title="Mess Menu">
        <EmptyState title="No menu available" description="Weekly menu has not been posted yet" />
      </Layout>
    );
  }

  return (
    <Layout title="This Week's Menu">
      {menu.specialMeal && (
        <div className="mb-6 p-4 bg-teal/10 border border-teal/30 rounded-xl text-teal font-medium text-sm">
          Special: {menu.specialMeal}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {DAYS.map((day) => (
          <div key={day} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
            <h3 className="font-bold text-navy capitalize mb-4 pb-2 border-b border-slate-100">{day}</h3>
            <div className="space-y-3">
              {['breakfast', 'lunch', 'dinner'].map((meal) => {
                const Icon = mealIcons[meal];
                return (
                  <div key={meal} className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                      <Icon size={14} className="text-teal" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 capitalize">{meal}</p>
                      <p className="text-sm text-navy">{menu.schedule[day]?.[meal] || '—'}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}
