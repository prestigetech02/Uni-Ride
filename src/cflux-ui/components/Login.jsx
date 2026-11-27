import { useState } from 'react';
import './Login.css';
import logo from '../assets/logo.png';
import bus from '../assets/bus.png';

/**
 * Log In screen — pixel-matched to Figma node 135:78
 */
export default function Login({
  onSubmit,
  onForgotPassword,
  onCreateAccount,
}) {
  const [matric, setMatric] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit?.({ matric, password, remember });
  }

  return (
    <div className="cflux-login" data-node-id="135:78">
      <img
        className="cflux-login__logo"
        src={logo}
        alt="CFluxShuttle"
      />

      <div className="cflux-login__heading">
        <h1>Welcome back!</h1>
        <p>Log in to book your campus shuttle</p>
      </div>

      <form className="cflux-login__form" onSubmit={handleSubmit}>
        <label className="cflux-field">
          <span className="cflux-field__icon" aria-hidden>
            {/* graduation-cap style icon via emoji fallback if no svg */}
            <svg width="20" height="16" viewBox="0 0 20 16" fill="none">
              <path
                d="M10 0L0 5.5L10 11L18 6.6V12H20V5.5L10 0Z"
                fill="#9A9A9A"
              />
              <path d="M3 8.2V12.2L10 16L17 12.2V8.2L10 12L3 8.2Z" fill="#9A9A9A" />
            </svg>
          </span>
          <input
            type="text"
            name="matric"
            placeholder="Matriculation number"
            autoComplete="username"
            value={matric}
            onChange={(e) => setMatric(e.target.value)}
            required
          />
        </label>

        <label className="cflux-field">
          <span className="cflux-field__icon" aria-hidden>
            <svg width="16" height="21" viewBox="0 0 16 21" fill="none">
              <rect x="1" y="9" width="14" height="11" rx="2" stroke="#9A9A9A" strokeWidth="1.5" />
              <path
                d="M4 9V6a4 4 0 018 0v3"
                stroke="#9A9A9A"
                strokeWidth="1.5"
                fill="none"
              />
            </svg>
          </span>
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="cflux-field__toggle"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword((v) => !v)}
          >
            <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
              <path
                d="M1 7s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6z"
                stroke="#9A9A9A"
                strokeWidth="1.4"
                fill="none"
              />
              <circle cx="10" cy="7" r="2.5" stroke="#9A9A9A" strokeWidth="1.4" />
            </svg>
          </button>
        </label>

        <div className="cflux-login__row">
          <label className="cflux-login__remember">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Remember me
          </label>
          <button
            type="button"
            className="cflux-login__forgot"
            onClick={onForgotPassword}
          >
            Forgot Password?
          </button>
        </div>

        <button type="submit" className="cflux-login__submit">
          Log In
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

        <div className="cflux-login__divider">Or</div>

        <p className="cflux-login__footer">
          New to CFluxRide?{' '}
          <button type="button" onClick={onCreateAccount}>
            Create account
          </button>
        </p>
      </form>

      <img
        className="cflux-login__bus"
        src={bus}
        alt="CFluxRide campus shuttle"
      />
    </div>
  );
}