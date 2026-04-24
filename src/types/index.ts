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
  layout: string[];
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

export type Database = {
  public: {
    Tables: {
      phrases: {
        Row: Phrase;
        Insert: {
          id?: string;
          text: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          text?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      sessions: {
        Row: Session;
        Insert: {
          id?: string;
          code: string;
          host_id: string;
          status?: 'active' | 'closed';
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          host_id?: string;
          status?: 'active' | 'closed';
          created_at?: string;
        };
        Relationships: [];
      };
      players: {
        Row: Player;
        Insert: {
          id: string;
          session_id: string;
          display_name: string;
          avatar_url?: string | null;
          score?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          display_name?: string;
          avatar_url?: string | null;
          score?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "players_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          }
        ];
      };
      cards: {
        Row: Card;
        Insert: {
          id?: string;
          player_id: string;
          session_id: string;
          layout: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          player_id?: string;
          session_id?: string;
          layout?: string[];
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cards_player_id_fkey";
            columns: ["player_id"];
            isOneToOne: false;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cards_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          }
        ];
      };
      marks: {
        Row: Mark;
        Insert: {
          id?: string;
          player_id: string;
          session_id: string;
          phrase_id: string;
          status?: MarkStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          player_id?: string;
          session_id?: string;
          phrase_id?: string;
          status?: MarkStatus;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "marks_phrase_id_fkey";
            columns: ["phrase_id"];
            isOneToOne: false;
            referencedRelation: "phrases";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "marks_player_id_fkey";
            columns: ["player_id"];
            isOneToOne: false;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "marks_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
