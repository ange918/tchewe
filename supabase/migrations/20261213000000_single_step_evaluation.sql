-- Migration vers une évaluation unique de 10 questions sans chronomètre ni délai de 48h.

create or replace function public.evaluation_is_open(
  p_status public.dossier_status,
  p_unlock_at timestamptz
)
returns boolean
language sql
stable
set search_path = ''
as $$
  select p_status in ('approved', 'awaiting_next_phase');
$$;

create or replace function public.get_phase_questions(p_phase smallint)
returns table (
  question_id text,
  ordinal smallint,
  statement text,
  options text[],
  seconds smallint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_dossier public.dossiers;
begin
  select * into v_dossier from public.dossiers where owner_id = (select auth.uid());
  if not found then
    raise exception 'Aucun dossier pour ce compte' using errcode = 'P0002';
  end if;

  if v_dossier.status not in ('approved', 'awaiting_next_phase') then
    raise exception 'L''évaluation n''est pas ouverte' using errcode = '42501';
  end if;

  if not exists (select 1 from public.eligibility e where e.dossier_id = v_dossier.id) then
    raise exception 'Les conditions d''accès n''ont pas été validées' using errcode = '42501';
  end if;

  return query
    select q.id, q.ordinal, q.statement, q.options, 0::smallint as seconds
    from public.quiz_questions q
    where q.phase = 1
    order by q.ordinal;
end;
$$;

create or replace function public.submit_phase_answers(p_phase smallint, p_answers smallint[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_dossier public.dossiers;
  v_total int;
  v_score int;
  v_passed boolean;
begin
  select * into v_dossier from public.dossiers where owner_id = (select auth.uid()) for update;
  if not found then
    raise exception 'Aucun dossier pour ce compte' using errcode = 'P0002';
  end if;

  if v_dossier.status not in ('approved', 'awaiting_next_phase') then
    raise exception 'L''évaluation n''est pas ouverte' using errcode = '42501';
  end if;

  select count(*) into v_total from public.quiz_questions q where q.phase = 1;

  if coalesce(array_length(p_answers, 1), 0) <> v_total then
    raise exception 'Nombre de réponses inattendu' using errcode = '22023';
  end if;

  select count(*) into v_score
  from public.quiz_questions q
  where q.phase = 1
    and p_answers[q.ordinal] = q.answer_index;

  v_passed := (v_score::numeric / v_total) * 100 >= public.pass_threshold();

  if not v_passed then
    return jsonb_build_object(
      'passed', false, 'score', v_score, 'total', v_total, 'phase', 1
    );
  end if;

  insert into public.phase_results (dossier_id, phase, score, total)
  values (v_dossier.id, 1, v_score, v_total)
  on conflict (dossier_id, phase) do update
    set score = excluded.score,
        total = excluded.total,
        completed_at = now();

  update public.dossiers
  set status = 'evaluated',
      current_phase = 1,
      unlock_at = null
  where id = v_dossier.id;

  return jsonb_build_object(
    'passed', true,
    'score', v_score,
    'total', v_total,
    'phase', 1,
    'unlock_at', null
  );
end;
$$;
