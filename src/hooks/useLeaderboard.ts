import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type {Player} from '../types';

export const useLeaderboard = (sessionId?: string) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) return;

    const fetchPlayers = async () => {
      const { data, error } = await supabase
        .from('players')
        .select('*')
        .eq('session_id', sessionId)
        .order('score', { ascending: false });

      if (!error && data) {
        setPlayers(data);
      }
      setLoading(false);
    };

    fetchPlayers();

    // Subscribe to score updates
    const channel = supabase
      .channel(`leaderboard:${sessionId}`)
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'players', 
          filter: `session_id=eq.${sessionId}` 
        },
        () => {
          // Re-fetch sorted list when any player update occurs
          fetchPlayers();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId]);

  return { players, loading };
};
