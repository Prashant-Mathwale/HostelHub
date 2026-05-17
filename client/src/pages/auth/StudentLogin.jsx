import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { GraduationCap, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../components/auth/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function StudentLogin() {
  const { loginStudent } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await loginStudent(data.email, data.password);
      toast.success(`Welcome back, ${res.name}!`);
      navigate('/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Student sign in"
      subtitle="Access your room, fees, complaints, and mess menu"
      footer={
        <div className="mt-6 space-y-4">
          <Link
            to="/login/admin"
            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border border-slate-200 bg-gradient-to-r from-navy/5 to-teal/5 text-navy text-sm font-semibold hover:shadow-md hover:border-teal/30 transition-all"
          >
            <Shield size={18} className="text-teal" />
            Admin Portal — Sign in as administrator
          </Link>
          <p className="text-center text-sm text-slate-500">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-teal font-medium hover:underline">Register</Link>
            {' · '}
            <Link to="/" className="text-teal font-medium hover:underline">Home</Link>
          </p>
        </div>
      }
    >
      <div className="flex items-center gap-2 mb-6 p-3 bg-teal/5 rounded-xl">
        <GraduationCap className="text-teal" size={20} />
        <span className="text-sm font-medium text-navy">Student portal</span>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
        <Input label="Password" type="password" placeholder="••••••••" error={errors.password?.message} {...register('password')} />
        <Button type="submit" className="w-full" loading={loading}>Sign in as Student</Button>
      </form>
    </AuthLayout>
  );
}
