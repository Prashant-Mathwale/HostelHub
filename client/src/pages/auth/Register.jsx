import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Min 6 characters'),
  phone: z.string().optional(),
  course: z.string().min(1, 'Course required'),
  year: z.coerce.number().min(1).max(6),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
});

export default function Register() {
  const { register: reg } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await reg(data);
      toast.success('Account created!');
      navigate('/student/dashboard');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.code === 'ERR_NETWORK'
          ? 'Cannot reach server. Run: npm run mongo (once), then npm run dev in the server folder. Restart the client after changing .env.'
          : 'Registration failed');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen app-shell py-12 px-4">
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 rounded-xl bg-teal flex items-center justify-center">
            <Building2 className="text-white" size={20} />
          </div>
          <span className="font-bold text-navy text-xl">HostelHub</span>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          <h2 className="text-2xl font-bold text-navy mb-1">Student Registration</h2>
          <p className="text-slate-500 text-sm mb-6">Create your student account to access the portal</p>
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" error={errors.name?.message} {...register('name')} />
            <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
            <Input label="Password" type="password" error={errors.password?.message} {...register('password')} />
            <Input label="Phone" error={errors.phone?.message} {...register('phone')} />
            <Input label="Course" error={errors.course?.message} {...register('course')} />
            <Input label="Year" type="number" error={errors.year?.message} {...register('year')} />
            <Input label="Guardian Name" error={errors.guardianName?.message} {...register('guardianName')} />
            <Input label="Guardian Phone" className="sm:col-span-2" error={errors.guardianPhone?.message} {...register('guardianPhone')} />
            <Button type="submit" className="sm:col-span-2 w-full" loading={loading}>Register</Button>
          </form>
          <Link
            to="/login/admin"
            className="mt-6 flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border border-navy/20 bg-navy/5 text-navy text-sm font-medium hover:bg-navy/10 transition-colors"
          >
            Admin Portal — Sign in as administrator
          </Link>
          <p className="mt-4 text-center text-sm text-slate-500">
            Already registered?{' '}
            <Link to="/login/student" className="text-teal font-medium hover:underline">Student sign in</Link>
            {' · '}
            <Link to="/" className="text-teal font-medium hover:underline">Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
