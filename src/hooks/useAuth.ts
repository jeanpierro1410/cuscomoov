import { useState, useCallback, useEffect } from 'react';
import { Operator } from '../types';

const STORAGE_KEY = 'cuscomoov_operator';

export function useAuth() {
  const [operator, setOperator] = useState<Operator | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (operator) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(operator));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [operator]);

  const login = useCallback((op: Operator) => {
    setOperator(op);
  }, []);

  const logout = useCallback(() => {
    setOperator(null);
  }, []);

  return { operator, login, logout };
}
