import type { FormEvent } from 'react';

interface LoginScreenProps {
  onLogin: (email: string, password: string) => Promise<void>;
  loginError: string;
  isLoggingIn: boolean;
}

export function LoginScreen({ onLogin, loginError, isLoggingIn }: LoginScreenProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    void onLogin(String(formData.get('email')), String(formData.get('password')));
  };

  return (
    <div className="login-container">
      <div className="glass-panel login-card">
        <div className="login-brand text-gradient-gold">CALEESI</div>
        <div className="login-subtitle">A private family archive for memories, milestones, and connection</div>
        
        <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left', marginBottom: '24px'}}>
          <div className="form-group">
            <label htmlFor="login-email">Email address</label>
            <input id="login-email" name="email" type="email" className="form-input" placeholder="Enter email..." autoComplete="email" required />
          </div>
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input id="login-password" name="password" type="password" className="form-input" placeholder="Enter password..." autoComplete="current-password" required />
          </div>
          {loginError && <p role="alert" className="form-error">{loginError}</p>}
          <button type="submit" className="btn-primary" disabled={isLoggingIn}>
            {isLoggingIn ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
