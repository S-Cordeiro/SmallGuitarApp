// Types of the Supabase tables, written by hand to match supabase/migrations/0001_init.sql.
// Keep in sync with the migrations (or regenerate with `supabase gen types typescript`).

export type SongStatus = "learning" | "known";

type SongRow = {
  id: string;
  user_id: string;
  title: string;
  artist: string | null;
  links: string[];
  tags: string[];
  status: SongStatus;
  learned_at: string | null;
  created_at: string;
  updated_at: string;
};

type PracticeLogRow = {
  id: string;
  user_id: string;
  song_id: string;
  played_on: string;
  created_at: string;
};

type DailyPickRow = {
  user_id: string;
  day: string;
  position: number;
  song_id: string;
};

type NoteRow = {
  user_id: string;
  content: string;
  updated_at: string;
};

type Table<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Row>;
  Update: Partial<Row>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      songs: Table<SongRow, "title">;
      practice_log: Table<PracticeLogRow, "song_id" | "played_on">;
      daily_picks: Table<DailyPickRow, "day" | "position" | "song_id">;
      notes: Table<NoteRow, never>;
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

export type Song = Pick<
  SongRow,
  "id" | "title" | "artist" | "links" | "tags" | "status" | "learned_at" | "created_at"
>;

export const SONG_COLUMNS = "id, title, artist, links, tags, status, learned_at, created_at";
