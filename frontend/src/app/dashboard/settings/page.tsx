'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/authStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { api } from '@/lib/api';

const profileSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const { user, isAuthenticated, isLoading, fetchUser } = useAuthStore();
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push('/login');
  }, [isLoading, isAuthenticated, router]);

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name || '', phone: user?.phone || '' },
  });
  const passwordForm = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

  const onProfileSubmit = async (data: ProfileForm) => {
    setMessage('');
    setError('');
    try {
      await api.put('/auth/profile', data);
      await fetchUser();
      setMessage('Profile updated successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const onPasswordSubmit = async (data: PasswordForm) => {
    setMessage('');
    setError('');
    try {
      await api.put('/auth/password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      setMessage('Password updated successfully');
      passwordForm.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password update failed');
    }
  };

  if (isLoading || !user) return <PageLoader />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="grid lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1 hidden lg:block">
          <Sidebar type="dashboard" />
        </aside>
        <div className="lg:col-span-3 space-y-8">
          <h1 className="font-serif text-3xl text-charcoal">Settings</h1>
          {message && <p className="text-sm text-green-600 bg-green-50 p-3 rounded-sm">{message}</p>}
          {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-sm">{error}</p>}

          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="bg-white p-6 rounded-sm border border-charcoal/5 space-y-4">
            <h2 className="font-serif text-xl text-charcoal">Profile</h2>
            <Input label="Name" id="name" {...profileForm.register('name')} />
            <Input label="Phone" id="phone" {...profileForm.register('phone')} />
            <Button type="submit" isLoading={profileForm.formState.isSubmitting}>Save Changes</Button>
          </form>

          <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="bg-white p-6 rounded-sm border border-charcoal/5 space-y-4">
            <h2 className="font-serif text-xl text-charcoal">Change Password</h2>
            <Input label="Current Password" id="currentPassword" type="password" error={passwordForm.formState.errors.currentPassword?.message} {...passwordForm.register('currentPassword')} />
            <Input label="New Password" id="newPassword" type="password" error={passwordForm.formState.errors.newPassword?.message} {...passwordForm.register('newPassword')} />
            <Input label="Confirm Password" id="confirmPassword" type="password" error={passwordForm.formState.errors.confirmPassword?.message} {...passwordForm.register('confirmPassword')} />
            <Button type="submit" isLoading={passwordForm.formState.isSubmitting}>Update Password</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
