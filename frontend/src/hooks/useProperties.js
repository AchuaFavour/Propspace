import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

export const useProperties = (filters = {}) => {
  const [properties, setProperties] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
      const { data } = await api.get(`/properties?${params.toString()}`);
      setProperties(data.properties);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load properties.');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    fetchProperties();
    return () => {}; // cleanup placeholder — no subscriptions needed here
  }, [fetchProperties]);

  return { properties, total, pages, loading, error, refetch: fetchProperties };
};

export const useMyProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMyProperties = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/properties/user/my');
      setProperties(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your listings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyProperties();
  }, [fetchMyProperties]);

  return { properties, loading, error, refetch: fetchMyProperties };
};

export const useProperty = (id) => {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const fetchProperty = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await api.get(`/properties/${id}`);
        if (!cancelled) setProperty(data);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || 'Property not found.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProperty();
    return () => { cancelled = true; }; // cancel on unmount
  }, [id]);

  return { property, loading, error };
};
