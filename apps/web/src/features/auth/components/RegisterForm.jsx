import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { AtSign, Lock, Mail, User } from 'lucide-react';

import Button from '@/components/ui/Button';
import api from '@/lib/axios';
import { connectSocket } from '@/lib/socket';
import AuthInput from './AuthInput';
import { registerSchema } from '../schemas';
import { authApi } from '../api/authApi';
import { authError, authLoading, credentialsReceived, userUpdated } from '../authSlice';

function readError(err) {
  const data = err?.response?.data;
  const detail = data?.details?.[0]?.message;
  if (data?.message && detail) return `${data.message}: ${detail}`;
  return data?.message || 'Something went wrong. Please try again.';
}

export default function RegisterForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registerSchema) });

  // Same steps as before (create the account, store the login, open the app),
  // plus: the optional full name is saved as the display name through the profile API
  const onSubmit = async ({ fullName, confirmPassword, ...values }) => {
    setSubmitting(true);
    setServerError('');
    dispatch(authLoading());
    try {
      const { user, accessToken } = await authApi.register(values);
      dispatch(credentialsReceived({ user, accessToken }));
      connectSocket();

      const name = fullName?.trim();
      if (name) {
        try {
          const res = await api.patch('/users/me/profile', { displayName: name });
          dispatch(
            userUpdated({
              profile: { ...(user?.profile || {}), ...(res.data?.data?.profile || { displayName: name }) },
            })
          );
        } catch {
          /* the account exists: the name can be set later in Settings */
        }
      }
      navigate('/app', { replace: true });
    } catch (err) {
      dispatch(authError());
      setServerError(readError(err));
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5" noValidate>
      <AuthInput
        icon={User}
        aria-label="Full name"
        placeholder="Full name (optional)"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <AuthInput
        icon={AtSign}
        aria-label="Username"
        placeholder="Username (letters, numbers, _)"
        autoComplete="username"
        error={errors.username?.message}
        {...register('username')}
      />
      <AuthInput
        icon={Mail}
        type="email"
        aria-label="Email address"
        placeholder="Email address"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <AuthInput
        icon={Lock}
        type="password"
        aria-label="Password"
        placeholder="Password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <AuthInput
        icon={Lock}
        type="password"
        aria-label="Confirm password"
        placeholder="Confirm password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />

      {serverError && <p className="text-sm text-ember-hot">{serverError}</p>}

      <Button type="submit" size="lg" isLoading={submitting} className="mt-1 w-full">
        Sign Up
      </Button>

      <p className="text-center text-sm text-paper">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-ember hover:underline">
          Log In
        </Link>
      </p>
    </form>
  );
}