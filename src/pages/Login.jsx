import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      rememberMe: false,
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await login(data.email, data.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.message || 'Login failed. Please try again.');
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
        <div className="flex-1 flex flex-col items-center justify-center px-8 sm:px-10 py-16 gap-10">
          {/* Wordmark */}
          <div className="flex flex-col items-center gap-2">
            <h1 className="text-4xl sm:text-[2.75rem] font-extrabold tracking-tight leading-none">
              <span className="italic text-[#4fd6ef]">J</span>
              <span className="text-white">Code-Tutor</span>
            </h1>
            <p className="text-[13px] text-[#8fb4c4] text-center max-w-[220px]">
              Sign in to continue analyzing your code
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-[280px] flex flex-col gap-4">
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
                  autoComplete="current-password"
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

          

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-2xl bg-gradient-to-r from-[#1ba9c9] to-[#0c7fa0] py-3.5 text-sm font-bold tracking-[0.15em] text-white uppercase shadow-lg shadow-[#0c7fa0]/30 hover:brightness-110 active:brightness-95 transition disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Logining
            </button>
          </form>
        </div>

        {/* Footer note */}
        <div className="px-8 pb-10 sm:pb-12 text-center">
          <p className="text-xs text-[#6f95a5]">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#4fd6ef] hover:text-[#7fe3f5] font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}