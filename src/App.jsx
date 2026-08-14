import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { checkAuthStatus } from './redux/slices/authSlice';
import AppRoutes from './routes/AppRoutes';

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(checkAuthStatus());
    document.documentElement.classList.remove('dark');
  }, [dispatch]);

  return <AppRoutes />;
};

export default App;
