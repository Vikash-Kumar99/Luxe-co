'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/authStore';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const registerSchema = loginSchema.extend({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function LoginForm() {
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const { login, register: registerUser, isLoading } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const registerForm = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onLogin = async (data: LoginForm) => {
    setError('');
    try {
      await login(data.email, data.password);
      router.push(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  const onRegister = async (data: RegisterForm) => {
    setError('');
    try {
      await registerUser(data.name, data.email, data.password);
      router.push(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="font-serif text-2xl text-charcoal">
            Luxe <span className="text-accent">&</span> Co
          </Link>
          <h1 className="font-serif text-2xl text-charcoal mt-6">
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p className="text-sm text-charcoal/60 mt-2">
            {isRegister ? 'Join us for exclusive offers and faster checkout' : 'Sign in to your account'}
          </p>
        </div>

        <div className="bg-white p-8 rounded-sm border border-charcoal/5 shadow-sm">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-sm" role="alert">
              {error}
            </div>
          )}

          {isRegister ? (
            <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
              <Input label="Full Name" id="name" error={registerForm.formState.errors.name?.message} {...registerForm.register('name')} />
              <Input label="Email" id="email" type="email" error={registerForm.formState.errors.email?.message} {...registerForm.register('email')} />
              <Input label="Password" id="password" type="password" error={registerForm.formState.errors.password?.message} {...registerForm.register('password')} />
              <Input label="Confirm Password" id="confirmPassword" type="password" error={registerForm.formState.errors.confirmPassword?.message} {...registerForm.register('confirmPassword')} />
              <Button type="submit" className="w-full" isLoading={isLoading}>Create Account</Button>
            </form>
          ) : (
            <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
              <Input label="Email" id="email" type="email" error={loginForm.formState.errors.email?.message} {...loginForm.register('email')} />
              <Input label="Password" id="password" type="password" error={loginForm.formState.errors.password?.message} {...loginForm.register('password')} />
              <Button type="submit" className="w-full" isLoading={isLoading}>Sign In</Button>
            </form>
          )}

          <div className="mt-6 text-center">
            <button
              onClick={() => { setIsRegister(!isRegister); setError(''); }}
              className="text-sm text-accent hover:underline"
            >
              {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
            </button>
          </div>

          {!isRegister && (
            <div className="mt-6 p-4 bg-warm-gray rounded-sm text-xs text-charcoal/60">
              <p className="font-medium text-charcoal mb-2">Demo Accounts:</p>
              <p>Admin: admin@luxeco.com / admin123</p>
              <p>Customer: sarah@example.com / demo123</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
