import { useEffect, useState, type FormEvent } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { AuthError, login, register, type PublicUser } from '../lib/auth';

export type AuthMode = 'login' | 'signup';

interface AuthDialogProps {
  /** Which form to show; null closes the dialog. */
  mode: AuthMode | null;
  onModeChange: (mode: AuthMode | null) => void;
  onAuthenticated: (user: PublicUser) => void;
}

export function AuthDialog({ mode, onModeChange, onAuthenticated }: AuthDialogProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isSignup = mode === 'signup';

  // Start each opened form (or switch between forms) with a clean slate,
  // keeping the username the player may already have typed.
  useEffect(() => {
    setPassword('');
    setConfirmPassword('');
    setError(null);
    setSubmitting(false);
  }, [mode]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (isSignup && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const user = isSignup
        ? await register(username, password)
        : await login(username, password);
      onAuthenticated(user);
      setUsername('');
      onModeChange(null);
    } catch (err) {
      setError(
        err instanceof AuthError ? err.message : 'Something went wrong. Please try again.',
      );
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={mode !== null} onOpenChange={open => !open && onModeChange(null)}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-amber-900">
            {isSignup ? '📝 Sign up' : '🔑 Log in'}
          </DialogTitle>
          <DialogDescription>
            Optional — you can always play as a guest. Signed-in players get their
            stats saved. Accounts are stored only in this browser.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
          <div className="grid gap-2">
            <Label htmlFor="auth-username">Username</Label>
            <Input
              id="auth-username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
              maxLength={20}
              placeholder={isSignup ? '3–20 letters, numbers or _' : undefined}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="auth-password">Password</Label>
            <Input
              id="auth-password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              placeholder={isSignup ? 'At least 6 characters' : undefined}
            />
          </div>

          {isSignup && (
            <div className="grid gap-2">
              <Label htmlFor="auth-confirm">Confirm password</Label>
              <Input
                id="auth-confirm"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="text-sm p-2 rounded-md bg-red-100 text-red-800 border border-red-300"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={submitting || !username.trim() || !password}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white"
          >
            {submitting ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
          </Button>
        </form>

        <p className="text-sm text-center text-muted-foreground">
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <button
            type="button"
            onClick={() => onModeChange(isSignup ? 'login' : 'signup')}
            className="text-amber-700 font-medium"
            style={{ textDecoration: 'underline', cursor: 'pointer' }}
          >
            {isSignup ? 'Log in' : 'Sign up'}
          </button>
        </p>
      </DialogContent>
    </Dialog>
  );
}
