import { useEffect, useState } from 'react';
import Layout from '../../components/layout/Layout';
import { feeAPI } from '../../api';
import Badge from '../../components/ui/Badge';
import { formatDate } from '../../utils/helpers';
import EmptyState from '../../components/ui/EmptyState';

export default function StudentFees() {
  const [fees, setFees] = useState([]);

  useEffect(() => {
    feeAPI.getMy().then((r) => setFees(r.data));
  }, []);

  return (
    <Layout title="Fee History">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {fees.length === 0 ? (
          <EmptyState title="No fee records" description="Your fee history will appear here" />
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="text-left px-6 py-3">Month</th>
                <th className="text-left px-6 py-3">Amount</th>
                <th className="text-left px-6 py-3">Status</th>
                <th className="text-left px-6 py-3">Payment Date</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((f) => (
                <tr key={f._id} className="border-t border-slate-50">
                  <td className="px-6 py-3 font-medium">{f.month} {f.year}</td>
                  <td className="px-6 py-3">₹{f.amount}</td>
                  <td className="px-6 py-3"><Badge status={f.status} /></td>
                  <td className="px-6 py-3 text-slate-500">{formatDate(f.paymentDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
