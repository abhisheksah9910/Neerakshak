// ============================================================
// main.jsx - the ENTRY POINT. React renders the app into <div id="root">.
// The providers wrap <App /> so every component can use them:
//   Redux Provider      -> global state (Redux Toolkit)
//   QueryClientProvider -> server state cache (React Query)
//   AppProvider         -> Context API (officer + toast)
//   BrowserRouter       -> client-side routing
// ============================================================
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AppProvider } from './context/AppContext.jsx';
import { store } from './store/store.js';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    // staleTime: data younger than 5 seconds is shown from the cache without asking the server again
    queries: { staleTime: 5000, retry: 1 },
  },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AppProvider>
      </QueryClientProvider>
    </Provider>
  </StrictMode>
);
