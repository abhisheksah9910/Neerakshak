// ============================================================
// Login.jsx - SIMPLE DEMO of a protected route.
// It only stores the officer name in the browser. It is NOT real security:
// there is no password and the server does not check anything.
// ============================================================
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import FormField from '../components/FormField.jsx';
import usePageTitle from '../hooks/usePageTitle.js';
import { useApp } from '../context/AppContext.jsx';
import { loginSchema, validate } from '../utils/validation.js';

export default function Login() {
  usePageTitle('Officer Login');
  const { officer, login } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState('');
  const [errors, setErrors] = useState({});

  // Go back to the page the user wanted before being sent here
  const goTo = location.state?.from || '/allocation';

  if (officer) return <Navigate to={goTo} replace />;

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = validate(loginSchema, { name });
    setErrors(result.errors);
    if (!result.data) return;
    login(result.data.name);
    navigate(goTo, { replace: true });
  };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <h1>Officer Login</h1>
        <p className="form-hint" style={{ marginBottom: 14 }}>
          The Allocation page is a protected route. Enter any officer name to continue.
          (Demo only – there is no password and no real security.)
        </p>
        <FormField label="Officer name" name="name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="off" autoFocus />
        <button type="submit" className="btn btn-navy" style={{ width: '100%' }}>Login</button>
      </form>
    </div>
  );
}
