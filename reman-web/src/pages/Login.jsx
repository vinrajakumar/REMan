import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail } from 'lucide-react';

export default function Login() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
        } catch (err) {
            setError('Invalid email or password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', height: '100vh', backgroundColor: 'var(--color-background-secondary)' }}>
            {/* Visual Side */}
            <div style={{ flex: 1, backgroundColor: 'var(--amber-800)', display: 'flex', flexDirection: 'column', padding: '64px', justifyContent: 'center', color: 'white' }}>
                <h1 style={{ fontSize: '48px', fontWeight: '700', marginBottom: '24px' }}>REMan.</h1>
                <p style={{ fontSize: '20px', color: 'var(--amber-100)', lineHeight: '1.5', maxWidth: '400px' }}>
                    The complete command center for residential construction.
                </p>
            </div>

            {/* Form Side */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="card" style={{ width: '100%', maxWidth: '420px', padding: '40px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '8px', color: 'var(--color-text-primary)' }}>Welcome back</h2>
                    <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '32px' }}>Please enter your details to sign in.</p>

                    {error && (
                        <div style={{ backgroundColor: 'var(--coral-50)', color: 'var(--coral-600)', padding: '12px', borderRadius: '8px', fontSize: '14px', marginBottom: '24px', fontWeight: '500' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={18} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '12px', top: '11px' }} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    style={{ width: '100%', padding: '10px 12px 10px 40px', border: '1px solid var(--color-border-primary)', borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit' }}
                                    placeholder="marcus@example.com"
                                    required
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: '32px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={18} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '12px', top: '11px' }} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    style={{ width: '100%', padding: '10px 12px 10px 40px', border: '1px solid var(--color-border-primary)', borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit' }}
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
                            disabled={loading}
                        >
                            {loading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
