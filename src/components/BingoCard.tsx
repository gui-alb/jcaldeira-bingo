import React from 'react';
import { BingoCell } from './BingoCell';
import type {CardCell} from '../hooks/useCard';
import type {Mark} from '../types';

interface BingoCardProps {
  cells: CardCell[];
  marks: Mark[];
  onToggleMark: (phraseId: string) => void;
}

export const BingoCard: React.FC<BingoCardProps> = ({ cells, marks, onToggleMark }) => {
  const getStatus = (phraseId: string) => {
    const mark = marks.find(m => m.phrase_id === phraseId);
    if (!mark) return 'none';
    return mark.status;
  };

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-lg mx-auto">
      {cells.map((cell, index) => (
        <BingoCell
          key={`${cell.phraseId}-${index}`}
          text={cell.text}
          isFree={cell.isFree}
          status={cell.isFree ? 'confirmed' : getStatus(cell.phraseId)}
          onClick={() => !cell.isFree && onToggleMark(cell.phraseId)}
        />
      ))}
    </div>
  );
};
