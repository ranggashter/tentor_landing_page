import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (attempts >= 5) {
      setError('Terlalu banyak percobaan. Coba lagi nanti.');
      setLoading(false);
      return;
    }

    const ok = await login(username, password);
    setLoading(false);
    if (ok) {
      navigate('/admin/dashboard');
    } else {
      setAttempts((a) => a + 1);
      setError('Username atau password salah.');
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: '#f7f8fa',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <div
        style={{
          background: '#fff',
          padding: '2rem',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
          width: '100%',
          maxWidth: 360,
        }}
      >
        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: '#333' }}>
          Login Admin
        </h2>

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label
              style={{
                display: 'block',
                marginBottom: 6,
                fontSize: 14,
                color: '#555',
              }}
            >
              Username
            </label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #ccc',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label
              style={{
                display: 'block',
                marginBottom: 6,
                fontSize: 14,
                color: '#555',
              }}
            >
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #ccc',
                outline: 'none',
              }}
            />
          </div>

          {error && (
            <div style={{ color: 'red', fontSize: 14, marginBottom: '0.5rem' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '10px',
              backgroundColor: loading ? '#999' : '#007bff',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: 600,
              transition: 'background-color 0.3s',
            }}
          >
            {loading ? 'Memeriksa...' : 'Login'}
          </button>
        </form>

        {/* <div
          style={{
            marginTop: '1rem',
            fontSize: 13,
            color: '#777',
            textAlign: 'center',
          }}
        >
          Admin default: <b>admin / 12345678</b>
        </div> */}
      </div>
    </div>
  );
};

export default Login;
