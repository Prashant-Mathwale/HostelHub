import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Layout from '../../components/layout/Layout';
import { useAuth } from '../../context/AuthContext';
import { studentAPI, authAPI } from '../../api';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function StudentProfile() {
  const { user, student, loadUser } = useAuth();
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { phone: '', guardianName: '', guardianPhone: '' },
  });

  useEffect(() => {
    if (user || student) {
      reset({
        phone: user?.phone || '',
        guardianName: student?.guardianName || '',
        guardianPhone: student?.guardianPhone || '',
      });
    }
  }, [user, student, reset]);
  const [pw, setPw] = useState({ current: '', new: '' });
  const [loading, setLoading] = useState(false);

  const onSave = async (data) => {
    if (!student?._id) return toast.error('Student profile not loaded');
    setLoading(true);
    try {
      await studentAPI.update(student._id, data);
      await loadUser();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await authAPI.changePassword(pw);
      toast.success('Password changed');
      setPw({ current: '', new: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <Layout title="My Profile">
      <div className="max-w-2xl space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h3 className="font-semibold text-navy mb-4">Personal Info</h3>
          <div className="grid grid-cols-2 gap-4 text-sm mb-6">
            <div><span className="text-slate-500">Name</span><p className="font-medium">{user?.name}</p></div>
            <div><span className="text-slate-500">Email</span><p className="font-medium">{user?.email}</p></div>
            <div><span className="text-slate-500">Course</span><p className="font-medium">{student?.course} (Year {student?.year})</p></div>
          </div>
          <form onSubmit={handleSubmit(onSave)} className="space-y-4">
            <Input label="Phone" {...register('phone')} />
            <Input label="Guardian Name" {...register('guardianName')} />
            <Input label="Guardian Phone" {...register('guardianPhone')} />
            <Button type="submit" loading={loading}>Save Changes</Button>
          </form>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h3 className="font-semibold text-navy mb-4">Change Password</h3>
          <form onSubmit={changePassword} className="space-y-4">
            <Input label="Current Password" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
            <Input label="New Password" type="password" value={pw.new} onChange={(e) => setPw({ ...pw, new: e.target.value })} />
            <Button type="submit">Update Password</Button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
