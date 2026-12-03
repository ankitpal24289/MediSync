import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

/**
 * Custom hook to monitor backend & database connectivity
 */
export const useHealthCheck = () => {
  const [healthData, setHealthData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/health');
      setHealthData(response.data);
    } catch (err) {
      setError(err.message || 'Could not connect to backend server');
      setHealthData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return { healthData, loading, error, refreshHealth: checkHealth };
};
