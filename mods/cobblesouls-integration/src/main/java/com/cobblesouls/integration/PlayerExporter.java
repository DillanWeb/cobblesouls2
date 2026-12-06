package com.cobblesouls.integration;

import com.cobblemon.mod.common.Cobblemon;
import com.cobblemon.mod.common.pokemon.Pokemon;
import com.google.gson.*;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.stats.Stats;
import java.time.Instant;
import java.util.*;

public final class PlayerExporter {
    public static final class Consent {
        public boolean profile = false, stats = false, collection = false, history = false, achievements = false;
        public String firstSeen;
        public Consent() { firstSeen = Instant.now().toString(); }
        public JsonObject flags() {
            JsonObject p = new JsonObject(); p.addProperty("profile", profile); p.addProperty("stats", stats);
            p.addProperty("collection", collection); p.addProperty("history", history); p.addProperty("achievements", achievements); return p;
        }
    }
    private PlayerExporter() {}
    // Called on the Minecraft server thread; only immutable JSON leaves this method.
    public static JsonObject export(ServerPlayer player, Consent consent, boolean online) {
        JsonObject snapshot = new JsonObject();
        snapshot.addProperty("kind", "player"); snapshot.addProperty("event_id", UUID.randomUUID().toString()); snapshot.addProperty("version", 1);
        JsonObject p = new JsonObject(); p.addProperty("id", player.getUUID().toString()); p.addProperty("nickname", player.getGameProfile().getName());
        p.add("privacy", consent.flags());
        if (consent.profile) {
            p.addProperty("joined_at", consent.firstSeen);
            p.addProperty("online", online); p.addProperty("last_seen_at", Instant.now().toString());
        }
        snapshot.add("player", p);
        if (consent.profile && consent.stats) {
            JsonObject metrics = new JsonObject();
            metrics.addProperty("play_seconds", player.getStats().getValue(Stats.CUSTOM.get(Stats.PLAY_TIME)) / 20L);
            snapshot.add("metrics", metrics);
        }
        // Never send even private collection entries without the player's explicit consent.
        JsonArray collection = new JsonArray();
        if (consent.profile && consent.collection) {
            Set<UUID> seen = new HashSet<>();
            for (Pokemon pokemon : Cobblemon.INSTANCE.getStorage().getParty(player)) add(collection, seen, pokemon);
            for (Pokemon pokemon : Cobblemon.INSTANCE.getStorage().getPC(player)) add(collection, seen, pokemon);
        }
        // [] purges previously synchronized collection when its consent is revoked.
        snapshot.add("collection", collection);
        return snapshot;
    }
    private static void add(JsonArray array, Set<UUID> seen, Pokemon pokemon) {
        if (pokemon == null || !seen.add(pokemon.getUuid())) return;
        if (array.size() >= 10000) throw new IllegalStateException("Collection outside portal limits");
        JsonObject entry = new JsonObject(); entry.addProperty("id", pokemon.getUuid().toString());
        entry.addProperty("pokemon_id", pokemon.getSpecies().getResourceIdentifier().toString());
        entry.addProperty("level", pokemon.getLevel()); entry.addProperty("form", pokemon.getForm().getName());
        entry.addProperty("shared", true); array.add(entry);
    }
}
