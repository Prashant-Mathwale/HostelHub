import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../components/auth/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function AdminLogin() {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await loginAdmin(data.email, data.password);
      toast.success(`Welcome, ${res.name}!`);
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Admin sign in"
      subtitle="Manage students, rooms, fees, complaints, and mess"
      footer={
        <p className="mt-6 text-center text-sm text-slate-500">
          <Link to="/" className="text-teal font-medium hover:underline">Back to portal selection</Link>
        </p>
      }
    >
      <div className="flex items-center gap-2 mb-6 p-3 bg-navy/5 rounded-xl">
        <Shield className="text-navy" size={20} />
        <span className="text-sm font-medium text-navy">Administrator access only</span>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Admin email" type="email" placeholder="admin@hostel.com" error={errors.email?.message} {...register('email')} />
        <Input label="Password" type="password" placeholder="••••••••" error={errors.password?.message} {...register('password')} />
        <Button type="submit" className="w-full" loading={loading}>Sign in as Admin</Button>
      </form>
      <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600">
        <p className="font-medium text-navy mb-1">Default admin (after seed)</p>
        <p>admin@hostel.com / admin123</p>
      </div>
    </AuthLayout>
  );
}
