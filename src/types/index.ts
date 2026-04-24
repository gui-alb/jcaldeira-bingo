export type Phrase = {
  id: string;
  text: string;
  created_at: string;
};

export type Session = {
  id: string;
  code: string;
  host_id: string;
  status: 'active' | 'closed';
  created_at: string;
};

export type Player = {
  id: string;
  session_id: string;
  display_name: string;
  avatar_url: string | null;
  score: number;
  created_at: string;
};

export type Card = {
  id: string;
  player_id: string;
  session_id: string;
  layout: string[]; // Array of phrase IDs
  created_at: string;
};

export type MarkStatus = 'pending' | 'confirmed';

export type Mark = {
  id: string;
  player_id: string;
  session_id: string;
  phrase_id: string;
  status: MarkStatus;
  created_at: string;
};

// Mock Database type for the client until types are generated
export type Database = {
  public: {
    Tables: {
      phrases: { Row: Phrase };
      sessions: { Row: Session };
      players: { Row: Player };
      cards: { Row: Card };
      marks: { Row: Mark };
    };
  };
};
