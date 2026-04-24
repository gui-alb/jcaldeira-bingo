import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export type CardCell = {
  phraseId: string;
  text: string;
  isFree: boolean;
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

      if (cardError) {
        console.error('Erro ao buscar cartão:', cardError);
        setLoading(false);
        return;
      }

      if (!cardData || !cardData.layout) {
        console.warn('Nenhum cartão encontrado para este jogador nesta sessão.');
        setLoading(false);
        return;
      }

      const layout = cardData.layout;

      // 2. Get all phrase texts
      const phraseIds = layout.filter(id => id !== 'FREE');
      
      const { data: phrasesData, error: phrasesError } = await supabase
        .from('phrases')
        .select('id, text')
        .in('id', phraseIds);

      if (phrasesError) {
        console.error('Erro ao buscar textos das frases:', phrasesError);
        setLoading(false);
        return;
      }

      const phraseMap = new Map<string, string>(
        (phrasesData || []).map(p => [p.id, p.text])
      );

      // 3. Map layout to cells
      const cardCells: CardCell[] = layout.map(id => ({
        phraseId: id,
        text: id === 'FREE' ? 'ESPAÇO LIVRE' : phraseMap.get(id) || 'Frase não encontrada',
        isFree: id === 'FREE'
      }));

      setCells(cardCells);
      setLoading(false);
    };

    fetchCardAndPhrases();
  }, [sessionId, playerId]);

  return { cells, loading };
};
