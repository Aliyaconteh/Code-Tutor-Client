import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';

const { mockSupabase, mockApi } = vi.hoisted(() => ({
  mockSupabase: {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    },
    from: vi.fn(),
  },
  mockApi: {
    get: vi.fn(),
    setToken: vi.fn(),
  },
}));

vi.mock('../services/supabase', () => ({ supabase: mockSupabase }));
vi.mock('../services/api', () => ({ api: mockApi }));

// No signed-in session on mount, and no active auth-state listener work to do,
// unless a test overrides these mocks.
function withDefaultAuthMocks() {
  mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } });
  mockSupabase.auth.onAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: vi.fn() } },
  });
}

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

beforeEach(() => {
  vi.clearAllMocks();
  withDefaultAuthMocks();
});

// Report Table 6.1: "Login — Valid user credentials — User authenticated
// and redirected to dashboard — Pass"
describe('AuthContext login', () => {
  it('authenticates the user and stores their profile on valid credentials', async () => {
    mockSupabase.auth.signInWithPassword.mockResolvedValue({
      data: {
        session: { access_token: 'token-123' },
        user: { id: 'user-1', email: 'student@makeni.edu' },
      },
      error: null,
    });
    mockApi.get.mockResolvedValue({
      data: { success: true, data: { user: { id: 'user-1', name: 'Aliya', email: 'student@makeni.edu' } } },
    });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.initialized).toBe(true));

    await act(async () => {
      await result.current.login('student@makeni.edu', 'correct-password');
    });

    expect(result.current.user).toMatchObject({ id: 'user-1', name: 'Aliya' });
    expect(mockApi.setToken).toHaveBeenCalledWith('token-123');
  });

  // Report Table 6.1: "Invalid login — Incorrect password — System rejects
  // request with an appropriate error message — Pass"
  it('rejects with an error and leaves the user unauthenticated on an incorrect password', async () => {
    mockSupabase.auth.signInWithPassword.mockResolvedValue({
      data: { session: null, user: null },
      error: { message: 'Invalid login credentials' },
    });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.initialized).toBe(true));

    await expect(
      act(async () => {
        await result.current.login('student@makeni.edu', 'wrong-password');
      })
    ).rejects.toThrow('Invalid login credentials');

    expect(result.current.user).toBeNull();
  });
});

describe('AuthContext logout', () => {
  it('clears the user and the API token on sign out', async () => {
    mockSupabase.auth.signOut.mockResolvedValue({ error: null });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.initialized).toBe(true));

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(mockApi.setToken).toHaveBeenCalledWith(null);
  });
});
