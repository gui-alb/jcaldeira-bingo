import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Mark } from '../types';

export const useMarks = (sessionId?: string, playerId?: string) => {
  const [marks, setMarks] = useState<Mark[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId || !playerId) {
      setLoading(false);
      return;
    }

    const fetchMarks = async () => {
      const { data, error } = await supabase
        .from('marks')
        .select('*')
        .eq('session_id', sessionId)
        .eq('player_id', playerId);

      if (!error && data) {
        setMarks(data);
      }
      setLoading(false);
    };

    fetchMarks();

    const channel = supabase
      .channel(`marks:${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'marks',
          filter: `session_id=eq.${sessionId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newMark = payload.new as Mark;
            if (newMark.player_id === playerId) {
              setMarks((prev) => [...prev, newMark]);
            }
          } else if (payload.eventType === 'UPDATE') {
            const updatedMark = payload.new as Mark;
            if (updatedMark.player_id === playerId) {
              setMarks((prev) => prev.map((m) => (m.id === updatedMark.id ? updatedMark : m)));
            }
          } else if (payload.eventType === 'DELETE') {
            const deletedMark = payload.old as Mark;
            setMarks((prev) => prev.filter((m) => m.id !== deletedMark.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId, playerId]);

  const toggleMark = async (phraseId: string) => {
    if (!sessionId || !playerId) return;

    const existingMark = marks.find((m) => m.phrase_id === phraseId);

    if (existingMark) {
      if (existingMark.status === 'confirmed') return;
      await supabase.from('marks').delete().eq('id', existingMark.id);
    } else {
      const { error } = await supabase.from('marks').insert({
        player_id: playerId,
        session_id: sessionId,
        phrase_id: phraseId,
        status: 'pending',
      });

      if (!error) {
        // Trigger backend confirmation check (Cloudflare Pages Function)
        fetch('/api/confirm-phrase', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ session_id: sessionId, phrase_id: phraseId }),
        }).catch(() => {
          // Non-fatal: confirmation will not run in local dev without Cloudflare
        });
      }
    }
  };

  return { marks, toggleMark, loading };
};
