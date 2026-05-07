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

    // Subscribe to session status changes so all players get notified when session ends
    const channel = supabase
      .channel(`session:${code}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'sessions',
          filter: `code=eq.${code.toUpperCase()}`,
        },
        (payload) => {
          setSession(payload.new as Session);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [code]);

  return { session, loading };
};
