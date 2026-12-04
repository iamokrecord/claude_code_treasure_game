import { Button } from './ui/button';
import type { PublicUser } from '../lib/auth';
import type { AuthMode } from './AuthDialog';

interface UserBarProps {
  user: PublicUser | null;
  onOpenAuth: (mode: AuthMode) => void;
  onLogout: () => void;
}

const formatScore = (score: number) => (score < 0 ? `-$${-score}` : `$${score}`);

export function UserBar({ user, onOpenAuth, onLogout }: UserBarProps) {
  return (
    // In normal flow (not absolute) so it never overlaps the title on small screens.
    <div className="w-full flex flex-col items-end gap-1 mb-4">
      <div className="flex items-center gap-2 px-3 py-2 bg-amber-200/80 backdrop-blur-sm rounded-lg shadow-lg border border-amber-400">
        {user ? (
          <>
            <span className="text-amber-900 font-medium">👤 {user.username}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={onLogout}
              className="border-amber-400"
            >
              Log out
            </Button>
          </>
        ) : (
          <>
            <span className="text-amber-800 text-sm">👤 Guest</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onOpenAuth('login')}
              className="border-amber-400"
            >
              Log in
            </Button>
            <Button
              size="sm"
              onClick={() => onOpenAuth('signup')}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              Sign up
            </Button>
          </>
        )}
      </div>

      <p className="text-xs text-amber-700">
        {user
          ? `Games: ${user.stats.gamesPlayed} · Wins: ${user.stats.wins} · Best: ${
              user.stats.bestScore === null ? '–' : formatScore(user.stats.bestScore)
            }`
          : 'Log in to save your stats (optional)'}
      </p>
    </div>
  );
}
