import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { errorMessage } from '../api/client.js';
import Field from '../components/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function validate({ name, email, password }, registering) {
  const errors = {};
  if (registering && !name.trim()) errors.name = 'Enter your name';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter a valid email';
  if (!password) errors.password = 'Enter your password';
  else if (registering && password.length < 8) errors.password = 'Use at least 8 characters';
  return errors;
}

export default function AuthPage({ mode }) {
  const registering = mode === 'register';
  const { authenticate } = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const bind = (name) => ({
    value: values[name],
    onChange: (e) => {
      setValues({ ...values, [name]: e.target.value });
      setErrors({ ...errors, [name]: undefined });
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(values, registering);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const { name, email, password } = values;
      // On success App swaps this page for the dashboard.
      await authenticate(mode, registering ? { name, email, password } : { email, password });
    } catch (error) {
      setErrors(error.response?.data?.fields ?? {});
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-dvh md:grid-cols-2">
      <div className="flex flex-col justify-center gap-3 bg-brand p-8 text-white md:p-14">
        <p className="text-4xl font-bold tracking-tight md:text-5xl">Finance Tracker</p>
        <p className="max-w-sm text-lg">Record what comes in and goes out, and see where your money goes each month.</p>
      </div>
      <main className="flex items-center justify-center p-6">
        <form onSubmit={submit} noValidate className="w-full max-w-sm space-y-4">
          <h1>{registering ? 'Create your account' : 'Log in'}</h1>
          {registering && <Field label="Name" error={errors.name}><input autoComplete="name" maxLength={60} {...bind('name')} /></Field>}
          <Field label="Email" error={errors.email}><input type="email" autoComplete="email" {...bind('email')} /></Field>
          <Field label="Password" error={errors.password}><input type="password" autoComplete={registering ? 'new-password' : 'current-password'} {...bind('password')} /></Field>
          <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : registering ? 'Create account' : 'Log in'}</button>
          <p className="text-center text-muted">
            {registering ? 'Already have an account? ' : 'New here? '}
            <Link className="font-medium text-accent underline" to={registering ? '/login' : '/register'}>{registering ? 'Log in' : 'Create an account'}</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
