import { useState } from 'react';
import './Signup.css';
import logo from '../assets/logo.png';

/**
 * Sign up screen — pixel-matched to Figma node 135:143
 */
export default function Signup({ onSubmit, onLogin }) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    matric: '',
    password: '',
    confirmPassword: '',
    terms: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    if (!form.terms) {
      alert('Please agree to the Terms & conditions');
      return;
    }
    onSubmit?.(form);
  }

  return (
    <div className="cflux-signup" data-node-id="135:143">
      <img className="cflux-signup__logo" src={logo} alt="CFluxShuttle" />

      <div className="cflux-signup__heading">
        <h1>Create your account</h1>
        <p>Your campus ride starts here</p>
      </div>

      <form className="cflux-signup__form" onSubmit={handleSubmit}>
        <label className="cflux-field">
          <span className="cflux-field__icon" aria-hidden>
            <UserIcon />
          </span>
          <input
            type="text"
            placeholder="First name"
            autoComplete="given-name"
            value={form.firstName}
            onChange={(e) => update('firstName', e.target.value)}
            required
          />
        </label>

        <label className="cflux-field">
          <span className="cflux-field__icon" aria-hidden>
            <UserIcon />
          </span>
          <input
            type="text"
            placeholder="Last name"
            autoComplete="family-name"
            value={form.lastName}
            onChange={(e) => update('lastName', e.target.value)}
            required
          />
        </label>

        <label className="cflux-field">
          <span className="cflux-field__icon" aria-hidden>
            <MailIcon />
          </span>
          <input
            type="email"
            placeholder="Student email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            required
          />
        </label>

        <label className="cflux-field">
          <span className="cflux-field__icon" aria-hidden>
            <CapIcon />
          </span>
          <input
            type="text"
            placeholder="Matriculation number"
            autoComplete="username"
            value={form.matric}
            onChange={(e) => update('matric', e.target.value)}
            required
          />
        </label>

        <label className="cflux-field">
          <span className="cflux-field__icon" aria-hidden>
            <LockIcon />
          </span>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            required
          />
          <button
            type="button"
            className="cflux-field__toggle"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword((v) => !v)}
          >
            <EyeIcon />
          </button>
        </label>

        <label className="cflux-field">
          <span className="cflux-field__icon" aria-hidden>
            <LockIcon />
          </span>
          <input
            type={showConfirm ? 'text' : 'password'}
            placeholder="Confirm Password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
            required
          />
          <button
            type="button"
            className="cflux-field__toggle"
            aria-label={showConfirm ? 'Hide password' : 'Show password'}
            onClick={() => setShowConfirm((v) => !v)}
          >
            <EyeIcon />
          </button>
        </label>

        <label className="cflux-signup__terms">
          <input
            type="checkbox"
            checked={form.terms}
            onChange={(e) => update('terms', e.target.checked)}
          />
          <span>
            i agree to the <a href="#terms">Terms &amp; conditions</a>
          </span>
        </label>

        <button type="submit" className="cflux-signup__submit">
          Create Account
          <svg width="16" height="14" viewBox="0 0 16 14" fill="none">
            <path
              d="M1 7h13M9 1l6 6-6 6"
              stroke="white"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className="cflux-signup__divider">Or</div>

        <p className="cflux-signup__footer">
          Already have an account?{' '}
          <button type="button" onClick={onLogin}>
            Log In
          </button>
        </p>
      </form>

      <div className="cflux-signup__note">
        <span className="cflux-signup__note-icon">
          <MailIcon />
        </span>
        <p>
          we&apos;ll send a verification code to your email for account
          verification. Your account may also require approval before you can
          access the shuttle service.
        </p>
      </div>
    </div>
  );
}

function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="4" stroke="#9A9A9A" strokeWidth="1.6" />
      <path
        d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6"
        stroke="#9A9A9A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="18" height="14" viewBox="0 0 20 16" fill="none">
      <rect x="1" y="1" width="18" height="14" rx="2" stroke="#9A9A9A" strokeWidth="1.5" />
      <path d="M1 3l9 6 9-6" stroke="#9A9A9A" strokeWidth="1.5" />
    </svg>
  );
}

function CapIcon() {
  return (
    <svg width="20" height="16" viewBox="0 0 20 16" fill="none">
      <path d="M10 0L0 5.5L10 11L18 6.6V12H20V5.5L10 0Z" fill="#9A9A9A" />
      <path d="M3 8.2V12.2L10 16L17 12.2V8.2L10 12L3 8.2Z" fill="#9A9A9A" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="16" height="20" viewBox="0 0 16 21" fill="none">
      <rect x="1" y="9" width="14" height="11" rx="2" stroke="#9A9A9A" strokeWidth="1.5" />
      <path d="M4 9V6a4 4 0 018 0v3" stroke="#9A9A9A" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
      <path
        d="M1 7s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6z"
        stroke="#9A9A9A"
        strokeWidth="1.4"
        fill="none"
      />
      <circle cx="10" cy="7" r="2.5" stroke="#9A9A9A" strokeWidth="1.4" />
    </svg>
  );
}