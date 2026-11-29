CREATE TYPE public.app_role AS ENUM ('admin');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE(user_id, role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_role ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role); $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) TO authenticated, service_role;

CREATE TABLE public.site_content (id text PRIMARY KEY DEFAULT 'singleton', data jsonb NOT NULL DEFAULT '{}'::jsonb, updated_at timestamptz NOT NULL DEFAULT now(), CONSTRAINT site_content_singleton CHECK(id = 'singleton'));
GRANT SELECT ON public.site_content TO anon;
GRANT SELECT, UPDATE ON public.site_content TO authenticated;
GRANT ALL ON public.site_content TO service_role;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY read_content ON public.site_content FOR SELECT TO anon, authenticated USING(id = 'singleton');
CREATE POLICY edit_content ON public.site_content FOR UPDATE TO authenticated USING((select public.has_role((select auth.uid()),'admin'))) WITH CHECK(id = 'singleton' AND (select public.has_role((select auth.uid()),'admin')));
INSERT INTO public.site_content(id,data) SELECT id,jsonb_build_object('settings', (data->'settings') - 'ranksTitle' - 'ranksSubtitle' - 'ranksCount' - 'ligaTitles', 'contributors',COALESCE(data->'contributors','[]'::jsonb)) FROM public.site_state WHERE id='singleton';
UPDATE public.site_content SET data = jsonb_set(data,'{settings,texts}', (data#>'{settings,texts}') - 'homeCardRanksTitle' - 'homeCardRanksDesc' - 'homeCardLigasTitle' - 'homeCardLigasDesc' - 'ligaPokemonAbout' - 'ligaPokemonNote' - 'ligaPokemonRules' - 'ligaMonotypeAbout' - 'ligaMonotypeNote' - 'ligaMonotypeRules' - 'ligaMonotypeCoringa' - 'ligasHealWarning' - 'comoFuncionaPontos' - 'comoFuncionaCompetitivo' - 'comoFuncionaPremiacao') WHERE id='singleton';
REVOKE ALL ON public.site_state FROM anon,authenticated;
COMMENT ON TABLE public.site_state IS 'DEPRECATED: archived competitive state; community content now uses site_content. Preserve historical records.';

CREATE TABLE public.server_installations(id text PRIMARY KEY DEFAULT 'cobblesouls', minecraft_version text NOT NULL, fabric_version text NOT NULL, cobblemon_version text NOT NULL, cobbleverse_version text NOT NULL, mods jsonb NOT NULL DEFAULT '[]', datapacks jsonb NOT NULL DEFAULT '[]', source_version bigint NOT NULL DEFAULT 0, synced_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.server_installations TO authenticated;
GRANT ALL ON public.server_installations TO service_role;
ALTER TABLE public.server_installations ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_installation ON public.server_installations FOR SELECT TO authenticated USING((select public.has_role((select auth.uid()),'admin')));

CREATE TABLE public.pokemon_catalog (id text PRIMARY KEY, dex_number integer, name text NOT NULL, image_url text, primary_type text NOT NULL, secondary_type text, generation integer, rarity text, legendary boolean NOT NULL DEFAULT false, mythical boolean NOT NULL DEFAULT false, regional boolean NOT NULL DEFAULT false, has_forms boolean NOT NULL DEFAULT false, availability text NOT NULL DEFAULT 'unconfigured' CHECK(availability IN ('available','unavailable','conditional','unconfigured')), source_mod text NOT NULL, installation_id text NOT NULL DEFAULT 'cobblesouls' REFERENCES public.server_installations(id), details jsonb NOT NULL DEFAULT '{}', updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.pokemon_catalog TO anon,authenticated;
GRANT ALL ON public.pokemon_catalog TO service_role;
ALTER TABLE public.pokemon_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY read_catalog ON public.pokemon_catalog FOR SELECT TO anon,authenticated USING(installation_id = 'cobblesouls');
CREATE INDEX pokemon_catalog_order_idx ON public.pokemon_catalog(dex_number,id);
CREATE INDEX pokemon_catalog_installation_idx ON public.pokemon_catalog(installation_id);
CREATE INDEX pokemon_catalog_type_idx ON public.pokemon_catalog(primary_type,secondary_type);

CREATE TABLE public.minecraft_players(id uuid PRIMARY KEY, nickname text NOT NULL, joined_at timestamptz, online boolean, presence_expires_at timestamptz, favorite_pokemon_id text REFERENCES public.pokemon_catalog(id), profile_public boolean NOT NULL DEFAULT false, stats_public boolean NOT NULL DEFAULT false, collection_public boolean NOT NULL DEFAULT false, history_public boolean NOT NULL DEFAULT false, achievements_public boolean NOT NULL DEFAULT false, source_version bigint NOT NULL DEFAULT 0, synced_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.minecraft_players TO anon,authenticated;
GRANT ALL ON public.minecraft_players TO service_role;
ALTER TABLE public.minecraft_players ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_players ON public.minecraft_players FOR SELECT TO anon,authenticated USING(profile_public);
CREATE UNIQUE INDEX minecraft_players_nickname_idx ON public.minecraft_players(lower(nickname));
CREATE INDEX minecraft_players_favorite_idx ON public.minecraft_players(favorite_pokemon_id);

CREATE TABLE public.player_stats(player_id uuid PRIMARY KEY REFERENCES public.minecraft_players(id), metrics jsonb NOT NULL DEFAULT '{}');
GRANT SELECT ON public.player_stats TO anon,authenticated;
GRANT ALL ON public.player_stats TO service_role;
ALTER TABLE public.player_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_stats ON public.player_stats FOR SELECT TO anon,authenticated USING(player_id IN (SELECT id FROM public.minecraft_players WHERE profile_public AND stats_public));

CREATE TABLE public.player_collection(id uuid PRIMARY KEY, player_id uuid NOT NULL REFERENCES public.minecraft_players(id), pokemon_id text NOT NULL REFERENCES public.pokemon_catalog(id), level integer CHECK(level BETWEEN 1 AND 100), form text, captured_at timestamptz, favorite boolean NOT NULL DEFAULT false, shared boolean NOT NULL DEFAULT false);
GRANT SELECT ON public.player_collection TO anon,authenticated;
GRANT ALL ON public.player_collection TO service_role;
ALTER TABLE public.player_collection ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_collection ON public.player_collection FOR SELECT TO anon,authenticated USING(shared AND player_id IN (SELECT id FROM public.minecraft_players WHERE profile_public AND collection_public));
CREATE INDEX player_collection_owner_idx ON public.player_collection(player_id,captured_at DESC);
CREATE INDEX player_collection_pokemon_idx ON public.player_collection(pokemon_id);

CREATE TABLE public.player_activities(id uuid PRIMARY KEY, player_id uuid NOT NULL REFERENCES public.minecraft_players(id), kind text NOT NULL, title text NOT NULL, occurred_at timestamptz NOT NULL, shared boolean NOT NULL DEFAULT false);
GRANT SELECT ON public.player_activities TO anon,authenticated;
GRANT ALL ON public.player_activities TO service_role;
ALTER TABLE public.player_activities ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_activities ON public.player_activities FOR SELECT TO anon,authenticated USING(shared AND player_id IN (SELECT id FROM public.minecraft_players WHERE profile_public AND history_public));
CREATE INDEX player_activities_owner_idx ON public.player_activities(player_id,occurred_at DESC);

CREATE TABLE public.achievements(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, description text NOT NULL, category text NOT NULL CHECK(category IN ('collector','explorer','trainer','rarities','veteran')), rarity text NOT NULL DEFAULT 'common' CHECK(rarity IN ('common','uncommon','rare','epic','legendary')), icon text NOT NULL DEFAULT 'medal', metric text NOT NULL CHECK(metric IN ('captures','unique_species','dex_entries','evolutions','biomes','dimensions','play_seconds','rare_captures','legendary_captures','alternate_forms','community_events')), target bigint NOT NULL CHECK(target>0 AND target<=1000000000000), reward text, active boolean NOT NULL DEFAULT false, deleted_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.achievements TO anon;
GRANT SELECT,INSERT,UPDATE ON public.achievements TO authenticated;
GRANT ALL ON public.achievements TO service_role;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_achievements ON public.achievements FOR SELECT TO anon USING(active AND deleted_at IS NULL);
CREATE POLICY member_achievements ON public.achievements FOR SELECT TO authenticated USING((active AND deleted_at IS NULL) OR (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY admin_create_achievement ON public.achievements FOR INSERT TO authenticated WITH CHECK((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY admin_edit_achievement ON public.achievements FOR UPDATE TO authenticated USING((select public.has_role((select auth.uid()),'admin'))) WITH CHECK((select public.has_role((select auth.uid()),'admin')));
CREATE INDEX achievements_created_idx ON public.achievements(created_at DESC);
INSERT INTO public.achievements(name,description,category,metric,target) VALUES ('Primeira captura','Capturar o primeiro Pokémon.','collector','captures',1),('Colecionador iniciante','Capturar 10 Pokémon diferentes.','collector','unique_species',10),('Colecionador dedicado','Capturar 50 Pokémon diferentes.','collector','unique_species',50),('Cem registros','Registrar 100 Pokémon na Pokédex.','collector','dex_entries',100),('Primeira evolução','Evoluir o primeiro Pokémon.','trainer','evolutions',1);

CREATE TABLE public.player_achievements(player_id uuid NOT NULL REFERENCES public.minecraft_players(id), achievement_id uuid NOT NULL REFERENCES public.achievements(id), progress bigint NOT NULL DEFAULT 0 CHECK(progress>=0), unlocked_at timestamptz, PRIMARY KEY(player_id,achievement_id));
GRANT SELECT ON public.player_achievements TO anon,authenticated;
GRANT ALL ON public.player_achievements TO service_role;
ALTER TABLE public.player_achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_progress ON public.player_achievements FOR SELECT TO anon,authenticated USING(player_id IN (SELECT id FROM public.minecraft_players WHERE profile_public AND achievements_public) AND achievement_id IN (SELECT id FROM public.achievements WHERE active AND deleted_at IS NULL));
CREATE INDEX player_achievements_definition_idx ON public.player_achievements(achievement_id);

CREATE TABLE public.sync_receipts(id uuid PRIMARY KEY, kind text NOT NULL, body_hash text NOT NULL, status text NOT NULL DEFAULT 'applied', received_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.sync_receipts TO authenticated;
GRANT ALL ON public.sync_receipts TO service_role;
ALTER TABLE public.sync_receipts ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_receipts ON public.sync_receipts FOR SELECT TO authenticated USING((select public.has_role((select auth.uid()),'admin')));
CREATE INDEX sync_receipts_received_idx ON public.sync_receipts(received_at DESC);

CREATE FUNCTION public.apply_minecraft_snapshot(p_event_id uuid,p_hash text,p_payload jsonb) RETURNS text LANGUAGE plpgsql SET search_path = public AS $$
DECLARE existing_hash text; row_item jsonb; pid uuid; old_version bigint; version bigint := (p_payload->>'version')::bigint; metrics jsonb;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('cobblesouls-sync'));
  SELECT body_hash INTO existing_hash FROM public.sync_receipts WHERE id=p_event_id;
  IF FOUND THEN
    IF existing_hash <> p_hash THEN RAISE EXCEPTION 'event_id_conflict'; END IF;
    RETURN 'duplicate';
  END IF;
  IF p_payload->>'kind' = 'catalog' THEN
    SELECT source_version INTO old_version FROM public.server_installations WHERE id='cobblesouls';
    IF old_version IS NOT NULL AND version<=old_version THEN
      INSERT INTO public.sync_receipts(id,kind,body_hash,status) VALUES(p_event_id,'catalog',p_hash,'stale'); RETURN 'stale';
    END IF;
    INSERT INTO public.server_installations(id,minecraft_version,fabric_version,cobblemon_version,cobbleverse_version,mods,datapacks,source_version)
    VALUES('cobblesouls',p_payload#>>'{installation,minecraft}',p_payload#>>'{installation,fabric}',p_payload#>>'{installation,cobblemon}',p_payload#>>'{installation,cobbleverse}',p_payload#>'{installation,mods}',p_payload#>'{installation,datapacks}',version)
    ON CONFLICT(id) DO UPDATE SET minecraft_version=excluded.minecraft_version,fabric_version=excluded.fabric_version,cobblemon_version=excluded.cobblemon_version,cobbleverse_version=excluded.cobbleverse_version,mods=excluded.mods,datapacks=excluded.datapacks,source_version=excluded.source_version,synced_at=now();
    UPDATE public.pokemon_catalog SET availability='unavailable',updated_at=now() WHERE installation_id='cobblesouls';
    FOR row_item IN SELECT value FROM jsonb_array_elements(p_payload->'pokemon') LOOP
      INSERT INTO public.pokemon_catalog(id,dex_number,name,image_url,primary_type,secondary_type,generation,rarity,legendary,mythical,regional,has_forms,availability,source_mod,details)
      VALUES(row_item->>'id',(row_item->>'dex_number')::integer,row_item->>'name',row_item->>'image_url',row_item->>'primary_type',row_item->>'secondary_type',(row_item->>'generation')::integer,row_item->>'rarity',(row_item->>'legendary')::boolean,(row_item->>'mythical')::boolean,(row_item->>'regional')::boolean,(row_item->>'has_forms')::boolean,row_item->>'availability',row_item->>'source_mod',row_item->'details')
      ON CONFLICT(id) DO UPDATE SET dex_number=excluded.dex_number,name=excluded.name,image_url=excluded.image_url,primary_type=excluded.primary_type,secondary_type=excluded.secondary_type,generation=excluded.generation,rarity=excluded.rarity,legendary=excluded.legendary,mythical=excluded.mythical,regional=excluded.regional,has_forms=excluded.has_forms,availability=excluded.availability,source_mod=excluded.source_mod,details=excluded.details,updated_at=now();
    END LOOP;
  ELSIF p_payload->>'kind' = 'player' THEN
    pid := (p_payload#>>'{player,id}')::uuid;
    SELECT source_version INTO old_version FROM public.minecraft_players WHERE id=pid;
    IF old_version IS NOT NULL AND version<=old_version THEN
      INSERT INTO public.sync_receipts(id,kind,body_hash,status) VALUES(p_event_id,'player',p_hash,'stale'); RETURN 'stale';
    END IF;
    INSERT INTO public.minecraft_players(id,nickname,joined_at,online,presence_expires_at,favorite_pokemon_id,profile_public,stats_public,collection_public,history_public,achievements_public,source_version)
    VALUES(pid,p_payload#>>'{player,nickname}',(p_payload#>>'{player,joined_at}')::timestamptz,(p_payload#>>'{player,online}')::boolean,CASE WHEN p_payload#>>'{player,online}' IS NOT NULL THEN now()+interval '120 seconds' ELSE NULL END,p_payload#>>'{player,favorite_pokemon_id}',(p_payload#>>'{player,privacy,profile}')::boolean,(p_payload#>>'{player,privacy,stats}')::boolean,(p_payload#>>'{player,privacy,collection}')::boolean,(p_payload#>>'{player,privacy,history}')::boolean,(p_payload#>>'{player,privacy,achievements}')::boolean,version)
    ON CONFLICT(id) DO UPDATE SET nickname=excluded.nickname,joined_at=COALESCE(public.minecraft_players.joined_at,excluded.joined_at),online=excluded.online,presence_expires_at=excluded.presence_expires_at,favorite_pokemon_id=excluded.favorite_pokemon_id,profile_public=excluded.profile_public,stats_public=excluded.stats_public,collection_public=excluded.collection_public,history_public=excluded.history_public,achievements_public=excluded.achievements_public,source_version=excluded.source_version,synced_at=now();
    metrics := p_payload->'metrics';
    IF metrics IS NOT NULL THEN
      SELECT COALESCE(jsonb_object_agg(key,value),'{}'::jsonb) INTO metrics FROM (SELECT key,max(value::text::bigint) AS value FROM (SELECT key,value FROM jsonb_each(metrics) UNION ALL SELECT key,value FROM public.player_stats s,jsonb_each(s.metrics) WHERE s.player_id=pid) m GROUP BY key) merged;
      INSERT INTO public.player_stats(player_id,metrics) VALUES(pid,metrics) ON CONFLICT(player_id) DO UPDATE SET metrics=excluded.metrics;
      INSERT INTO public.player_achievements(player_id,achievement_id,progress,unlocked_at)
      SELECT pid,id,least((metrics->>metric)::bigint,target),CASE WHEN (metrics->>metric)::bigint>=target THEN now() ELSE NULL END FROM public.achievements WHERE active AND deleted_at IS NULL AND metrics ? metric
      ON CONFLICT(player_id,achievement_id) DO UPDATE SET progress=greatest(public.player_achievements.progress,excluded.progress),unlocked_at=COALESCE(public.player_achievements.unlocked_at,excluded.unlocked_at);
    END IF;
    IF p_payload ? 'collection' THEN
      DELETE FROM public.player_collection WHERE player_id=pid;
      FOR row_item IN SELECT value FROM jsonb_array_elements(p_payload->'collection') LOOP
        INSERT INTO public.player_collection(id,player_id,pokemon_id,level,form,captured_at,favorite,shared) VALUES((row_item->>'id')::uuid,pid,row_item->>'pokemon_id',(row_item->>'level')::integer,row_item->>'form',(row_item->>'captured_at')::timestamptz,(row_item->>'favorite')::boolean,(row_item->>'shared')::boolean);
      END LOOP;
    END IF;
    FOR row_item IN SELECT value FROM jsonb_array_elements(COALESCE(p_payload->'activities','[]'::jsonb)) LOOP
      INSERT INTO public.player_activities(id,player_id,kind,title,occurred_at,shared) VALUES((row_item->>'id')::uuid,pid,row_item->>'kind',row_item->>'title',(row_item->>'occurred_at')::timestamptz,(row_item->>'shared')::boolean)
      ON CONFLICT(id) DO UPDATE SET shared=excluded.shared WHERE public.player_activities.player_id=pid;
    END LOOP;
  ELSE RAISE EXCEPTION 'invalid_snapshot_kind'; END IF;
  INSERT INTO public.sync_receipts(id,kind,body_hash) VALUES(p_event_id,p_payload->>'kind',p_hash);
  RETURN 'applied';
END; $$;
REVOKE EXECUTE ON FUNCTION public.apply_minecraft_snapshot(uuid,text,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.apply_minecraft_snapshot(uuid,text,jsonb) TO service_role;