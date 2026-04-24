import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Session } from '../types';

export const useSession = (code?: string) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!code) return;

    const fetchSession = async () => {
      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .eq('code', code.toUpperCase())
        .single();

      if (!error && data) {
        setSession(data);
      }
      setLoading(false);
    };

    fetchSession();
  }, [code]);

  return { session, loading };
};
