import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import '../styles/orderForm.css';
import { apiFetch } from "../config/api.js";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const workshopImage = '/tailoring-workshop.jpg';

function Login() {
  const [userName, setUserName] = useState('');
  const [userPassword, setuserPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [hasLoggedInBefore, setHasLoggedInBefore] = useState(() => {
    return localStorage.getItem('hc_has_logged_in_before') === 'true';
  });

  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const logoutMessage = location.state?.logoutMessage;

    if (!logoutMessage) return;

    setMessage(logoutMessage);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!message) return undefined;

    const timer = setTimeout(() => {
      setMessage('');
    }, 5000);

    return () => clearTimeout(timer);
  }, [message]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const loginRes = await apiFetch('/loginUser', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ userName, userPassword })
    });
    const res = await loginRes.json();
    if (!res.success) {
      setError(res.message)
      return
    } else {
      localStorage.setItem('hc_has_logged_in_before', 'true');
      setHasLoggedInBefore(true);
      navigate('/dashboard')
    }
  }

  return (
    <main className="login-page">
      {message && (
        <div className="order-workspace-toast-wrap" aria-live="polite">
          <div className="order-workspace-toast order-workspace-toast--success" role="status">
            <span className="order-workspace-toast__icon" aria-hidden="true">&#10003;</span>
            <span className="order-workspace-toast__content">
              <strong>Success</strong>
              <span>{message}</span>
            </span>
          </div>
        </div>
      )}

      <div className="login-shell">
        <span className="login-frame login-frame--top" aria-hidden="true" />
        <span className="login-frame login-frame--bottom" aria-hidden="true" />
        <span className="login-dots login-dots--top" aria-hidden="true" />
        <span className="login-dots login-dots--bottom" aria-hidden="true" />

        <form onSubmit={handleLogin} className="login-panel" aria-label="Login panel">
          <div className="login-panel__inner">
            <div className="brand-logo brand-logo--light brand-logo--default">
              <img className="brand-logo__image" src="/hussain-logo-v2.svg" alt="Hussain Collection logo" />
              <span className="brand-logo__text">
                <strong>
                  <span>Hussain</span>
                  <em>Collection</em>
                </strong>
                <small>Tailoring Management Portal</small>
              </span>
            </div>

            <div className="login-intro">
              <h1>
                {hasLoggedInBefore ? (
                  <>Welcome <span>Back</span></>
                ) : (
                  <>Welcome</>
                )}
              </h1>
              <p> Sign in to access portal </p>
            </div>

            <section className="login-card" aria-label="Login form design">
              <label className="form-field">
                <span>Username</span>
                <span className="form-field__control">
                  <span className="form-field__icon form-field__icon--user" aria-hidden="true" />
                  <input name="username" type="text" onChange={(e) => { setUserName(e.target.value); setError('') }} placeholder="Enter username" autoComplete="username" />
                </span>
              </label>

              <label className="form-field">
                <span>Password</span>

                <span className="form-field__control form-field__control--password">
                  <span
                    className="form-field__icon form-field__icon--lock"
                    aria-hidden="true"
                  />

                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    onChange={(e) => {
                      setuserPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter password"
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="password-eye-button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <FaEye /> : <FaEyeSlash />}
                  </button>
                </span>
              </label>
              {
                error ? <span className="error-message">{error}</span> : null
              }
              <button className="primary-button login-submit" type="submit">
                <span>Login to Portal
                </span>
                <span className="login-submit__arrow" aria-hidden="true">&#8594;</span>
              </button>
            </section>

            <p className="login-copyright">&copy; 2026 Hussain Collection. All rights reserved.</p>
          </div>
        </form>


        <section className="login-visual" aria-label="Tailoring workshop with sewing machine">
          <svg
            className="login-visual__art"
            viewBox="0 0 1536 1024"
            preserveAspectRatio="none"
            role="img"
            aria-label="Vintage sewing machine in a tailoring workshop"
          >
            <defs>
              <clipPath id="workshop-curve">
                <path d="M 507 0 C 200 113 -15 307 28 481 C 66 640 361 762 304 1024 L 1536 1024 L 1536 0 Z" />
              </clipPath>
              <linearGradient id="workshop-overlay" x1="0" x2="1">
                <stop offset="0" stopColor="#070707" stopOpacity="0.55" />
                <stop offset="0.42" stopColor="#160b05" stopOpacity="0.2" />
                <stop offset="1" stopColor="#070707" stopOpacity="0.08" />
              </linearGradient>
              <radialGradient id="needle-orange-shadow" cx="68%" cy="43%" r="38%">
                <stop offset="0" stopColor="#F97316" stopOpacity="0.26" />
                <stop offset="0.36" stopColor="#F97316" stopOpacity="0.13" />
                <stop offset="0.74" stopColor="#C94F08" stopOpacity="0.05" />
                <stop offset="1" stopColor="#070707" stopOpacity="0" />
              </radialGradient>
            </defs>
            <image
              href={workshopImage}
              width="1536"
              height="1024"
              preserveAspectRatio="none"
              clipPath="url(#workshop-curve)"
            />
            <path
              d="M 507 0 C 200 113 -15 307 28 481 C 66 640 361 762 304 1024 L 1536 1024 L 1536 0 Z"
              fill="url(#workshop-overlay)"
            />
            <path
              className="login-visual__warmth"
              d="M 507 0 C 200 113 -15 307 28 481 C 66 640 361 762 304 1024 L 1536 1024 L 1536 0 Z"
              fill="url(#needle-orange-shadow)"
            />
            <path
              className="login-visual__curve"
              d="M 507 0 C 200 113 -15 307 28 481 C 66 640 361 762 304 1024"
            />
          </svg>
        </section>
      </div>
    </main>
  );
}

export default Login;
