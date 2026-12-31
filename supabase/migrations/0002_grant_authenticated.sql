-- Les projets Supabase récents n'accordent plus automatiquement l'accès aux nouvelles
-- tables : sans ces droits, toute lecture renvoie « permission denied ».
-- Seul le rôle « authenticated » (utilisateur connecté) les reçoit ; le RLS de 0001
-- limite toujours chacun à ses propres lignes. Le rôle « anon » n'a aucun accès.
grant select, insert, update, delete
  on public.songs, public.practice_log, public.daily_picks, public.notes
  to authenticated;
