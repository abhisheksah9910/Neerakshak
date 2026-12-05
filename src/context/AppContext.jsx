// ============================================================
// AppContext.jsx - CONTEXT API demonstration
// Shares two things with any component, without passing props down:
//   1) the logged-in officer (simple demo login)
//   2) a toast message ("Request saved") shown by the layout
// ============================================================
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const AppContext = createContext(null);

// Lazy initial state: this function runs only ONCE, on the first render.
const readSavedOfficer = () => {
  try {
    return sessionStorage.getItem('officerName');
  } catch {
    return null;
  }
};

export function AppProvider({ children }) {
  const [officer, setOfficer] = useState(readSavedOfficer);
  const [toast, setToast] = useState(null); // { message, type } or null

  // useCallback keeps the same function between renders, so components that
  // receive it do not re-render for no reason.
  const login = useCallback((name) => {
    sessionStorage.setItem('officerName', name);
    setOfficer(name);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem('officerName');
    setOfficer(null);
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  // Side effect with CLEANUP: hide the toast after 3.5 seconds.
  // If a new toast arrives first, the cleanup cancels the old timer.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // useMemo: the context value is rebuilt only when something inside changes.
  const value = useMemo(
    () => ({ officer, login, logout, toast, showToast }),
    [officer, login, logout, toast, showToast]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Custom hook: components write useApp() instead of useContext(AppContext)
export const useApp = () => useContext(AppContext);
