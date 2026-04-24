import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Player } from '../types';

export const usePlayer = (sessionId?: string) => {
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlayer = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !sessionId) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('players')
        .select('*')
        .eq('id', user.id)
        .eq('session_id', sessionId)
        .single();

      if (!error && data) {
        setPlayer(data);
      }
      setLoading(false);
    };

    fetchPlayer();

    // Subscribe to player updates (score changes)
    const channel = supabase
      .channel('player_updates')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'players', filter: `id=eq.${player?.id}` },
        (payload) => {
          setPlayer(payload.new as Player);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId, player?.id]);

  return { player, loading };
};
