import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import MainLayout from './layouts/MainLayout';
import AppRoutes from './routes/AppRoutes';

export const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <MainLayout>
            <AppRoutes />
          </MainLayout>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
