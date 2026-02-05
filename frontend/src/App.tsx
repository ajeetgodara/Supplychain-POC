import { AuthProvider } from './auth/AuthContext';
import ProtectedRoutes from './routes/ProtectedRoutes';
import { Toaster } from 'react-hot-toast';

const App = () => {
  return (
    <AuthProvider>
      <ProtectedRoutes />
      <Toaster position="top-right" />
    </AuthProvider>
  );
};

export default App;
