import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';

import Button from '@/components/ui/Button';
import AuthInput from './AuthInput';
import { loginSchema } from '../schemas';
import { useLogin } from '../hooks/useAuth';

// Switched on together with the password reset feature
const FORGOT_PASSWORD_ENABLED = false;

export default function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const login = useLogin();

  const onSubmit = (values) => {
    login.mutate(values);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <AuthInput
        icon={Mail}
        aria-label="Email or username"
        placeholder="Enter your email or username"
        autoComplete="username"
        error={errors.identifier?.message}
        {...register('identifier')}
      />
      <AuthInput
        icon={Lock}
        type="password"
        aria-label="Password"
        placeholder="Enter your password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />

      {login.isError && (
        <p className="text-sm text-ember-hot">
          {login.error?.response?.data?.message || 'Invalid credentials. Please try again.'}
        </p>
      )}

      <Button type="submit" size="lg" isLoading={login.isPending} className="mt-1 w-full">
        Log In
      </Button>

      {FORGOT_PASSWORD_ENABLED && (
        <Link to="/forgot-password" className="text-center text-sm font-medium text-ember hover:underline">
          Forgot your password?
        </Link>
      )}

      <div className="flex items-center gap-4 text-xs text-paper-muted">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <p className="text-center text-sm text-paper">
        Don't have an account?{' '}
        <Link to="/register" className="font-semibold text-ember hover:underline">
          Sign Up
        </Link>
      </p>
    </form>
  );
}