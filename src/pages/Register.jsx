import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name too long'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await registerUser(data.name, data.email, data.password);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full h-full bg-[#050d13] flex items-center justify-center">
      {/* Panel fills the full viewport on every breakpoint */}
      <div
        className="relative w-full h-full min-h-screen overflow-hidden flex flex-col"
        style={{
          background:
            'radial-gradient(120% 65% at 50% 0%, #14607e 0%, #0d3a52 32%, #082334 60%, #061621 100%)',
        }}
      >
        <div className="flex-1 flex flex-col items-center justify-center px-8 sm:px-10 py-14 gap-8">
          {/* Wordmark */}
          <div className="flex flex-col items-center gap-2">
            <h1 className="text-4xl sm:text-[2.75rem] font-extrabold tracking-tight leading-none">
              <span className="italic text-[#4fd6ef]">J</span>
              <span className="text-white">Code-Tutor</span>
            </h1>
            <p className="text-[13px] text-[#8fb4c4] text-center max-w-[240px]">
              Start analyzing code with AI in seconds
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-[300px] flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-3 rounded-2xl bg-white/[0.06] border border-white/15 px-4 py-3.5 focus-within:border-[#4fd6ef]/60 focus-within:bg-white/[0.09] transition-colors">
                <User className="h-5 w-5 text-[#7fa8b8] flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Enter your Name"
                  autoComplete="name"
                  className="w-full bg-transparent text-sm text-white placeholder-[#7fa8b8] outline-none"
                  {...register('name')}
                />
              </div>
              {errors.name?.message && (
                <p className="mt-1.5 ml-1 text-xs text-red-400">{errors.name.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center gap-3 rounded-2xl bg-white/[0.06] border border-white/15 px-4 py-3.5 focus-within:border-[#4fd6ef]/60 focus-within:bg-white/[0.09] transition-colors">
                <Mail className="h-5 w-5 text-[#7fa8b8] flex-shrink-0" />
                <input
                  type="email"
                  placeholder="Enter your Email"
                  autoComplete="email"
                  className="w-full bg-transparent text-sm text-white placeholder-[#7fa8b8] outline-none"
                  {...register('email')}
                />
              </div>
              {errors.email?.message && (
                <p className="mt-1.5 ml-1 text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center gap-3 rounded-2xl bg-white/[0.06] border border-white/15 px-4 py-3.5 focus-within:border-[#4fd6ef]/60 focus-within:bg-white/[0.09] transition-colors">
                <Lock className="h-5 w-5 text-[#7fa8b8] flex-shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your Password"
                  autoComplete="new-password"
                  className="w-full bg-transparent text-sm text-white placeholder-[#7fa8b8] outline-none"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-[#7fa8b8] hover:text-white transition-colors flex-shrink-0"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password?.message && (
                <p className="mt-1.5 ml-1 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center gap-3 rounded-2xl bg-white/[0.06] border border-white/15 px-4 py-3.5 focus-within:border-[#4fd6ef]/60 focus-within:bg-white/[0.09] transition-colors">
                <Lock className="h-5 w-5 text-[#7fa8b8] flex-shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirm your Password"
                  autoComplete="new-password"
                  className="w-full bg-transparent text-sm text-white placeholder-[#7fa8b8] outline-none"
                  {...register('confirmPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-[#7fa8b8] hover:text-white transition-colors flex-shrink-0"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword?.message && (
                <p className="mt-1.5 ml-1 text-xs text-red-400">{errors.confirmPassword.message}</p>
              )}
            </div>

            <p className="flex items-start gap-1.5 px-1 text-[11px] leading-snug text-[#7fa8b8]">
              <AlertCircle className="h-3.5 w-3.5 flex-shrink-0 mt-[1px]" />
              Password must be at least 8 characters with uppercase, lowercase, and number
            </p>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full rounded-2xl bg-gradient-to-r from-[#1ba9c9] to-[#0c7fa0] py-3.5 text-sm font-bold tracking-[0.15em] text-white uppercase shadow-lg shadow-[#0c7fa0]/30 hover:brightness-110 active:brightness-95 transition disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Account
            </button>
          </form>

          <p className="text-xs text-[#6f95a5]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#4fd6ef] hover:text-[#7fe3f5] font-medium">
              Sign in
            </Link>
          </p>
        </div>

        
      </div>
    </div>
  );
}