import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';
import { QueueProvider } from '@/context/QueueContext';
import ErrorBoundary from '@/components/ErrorBoundary';
import AppRouter from '@/routes/AppRouter';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <QueueProvider>
          <AppRouter />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#4ade80',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </QueueProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;