'use client';

import { useState, useCallback } from 'react';

/**
 * A generic hook to handle async operations with loading and error states.
 * Useful for connecting forms or actions to the service functions.
 */
export function useAsyncAction(asyncFunction) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await asyncFunction(...args);
      setData(result);
      return { data: result, error: null };
    } catch (err) {
      setError(err.message || 'An error occurred');
      return { data: null, error: err };
    } finally {
      setLoading(false);
    }
  }, [asyncFunction]);

  return { execute, loading, error, data };
}
