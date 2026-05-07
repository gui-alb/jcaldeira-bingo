import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export type CardCell = {
  phraseId: string;
  text: string;
};

export const useCard = (sessionId?: string, playerId?: string) => {
  const [cells, setCells] = useState<CardCell[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId || !playerId) {
      setLoading(false);
      return;
    }

    const fetchCardAndPhrases = async () => {
      setLoading(true);

      const { data: cardData, error: cardError } = await supabase
        .from('cards')
        .select('layout')
        .eq('session_id', sessionId)
        .eq('player_id', playerId)
        .maybeSingle();

      if (cardError || !cardData?.layout) {
        setLoading(false);
        return;
      }

      const layout: string[] = cardData.layout;

      const { data: phrasesData, error: phrasesError } = await supabase
        .from('phrases')
        .select('id, text')
        .in('id', layout);

      if (phrasesError) {
        setLoading(false);
        return;
      }

      const phraseMap = new Map<string, string>(
        (phrasesData || []).map((p) => [p.id, p.text])
      );

      setCells(layout.map((id) => ({
        phraseId: id,
        text: phraseMap.get(id) || 'Frase não encontrada',
      })));

      setLoading(false);
    };

    fetchCardAndPhrases();
  }, [sessionId, playerId]);

  return { cells, loading };
};
