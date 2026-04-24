import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Phrase } from '../types';

export type CardCell = {
  phraseId: string;
  text: string;
  isFree: boolean;
};

export const useCard = (sessionId?: string, playerId?: string) => {
  const [cells, setCells] = useState<CardCell[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId || !playerId) return;

    const fetchCardAndPhrases = async () => {
      // 1. Get card layout
      const { data: cardData, error: cardError } = await supabase
        .from('cards')
        .select('layout')
        .eq('session_id', sessionId)
        .eq('player_id', playerId)
        .single();

      if (cardError || !cardData) {
        setLoading(false);
        return;
      }

      // 2. Get all phrase texts
      const phraseIds = cardData.layout.filter(id => id !== 'FREE');
      const { data: phrasesData, error: phrasesError } = await supabase
        .from('phrases')
        .select('id, text')
        .in('id', phraseIds);

      if (phrasesError || !phrasesData) {
        setLoading(false);
        return;
      }

      const phraseMap = new Map(phrasesData.map(p => [p.id, p.text]));

      // 3. Map layout to cells
      const cardCells: CardCell[] = cardData.layout.map(id => ({
        phraseId: id,
        text: id === 'FREE' ? 'ESPAÇO LIVRE' : phraseMap.get(id) || '',
        isFree: id === 'FREE'
      }));

      setCells(cardCells);
      setLoading(false);
    };

    fetchCardAndPhrases();
  }, [sessionId, playerId]);

  return { cells, loading };
};
