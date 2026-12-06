package com.cobblesouls.integration;

import com.cobblemon.mod.common.api.pokemon.PokemonSpecies;
import com.cobblemon.mod.common.pokemon.*;
import com.cobblemon.mod.common.api.abilities.*;
import com.google.gson.*;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.server.MinecraftServer;
import java.util.*;

/** Registry data only. Loaded species are NOT proof of spawning availability. */
public final class CatalogExporter {
    private CatalogExporter() {}
    public static JsonObject export(MinecraftServer server) {
        JsonObject snapshot = new JsonObject();
        snapshot.addProperty("kind", "catalog");
        snapshot.addProperty("event_id", UUID.randomUUID().toString());
        snapshot.addProperty("version", 1);
        JsonObject installation = new JsonObject();
        FabricLoader loader = FabricLoader.getInstance();
        installation.addProperty("minecraft", version("minecraft"));
        installation.addProperty("fabric", version("fabricloader"));
        installation.addProperty("cobblemon", version("cobblemon"));
        installation.addProperty("cobbleverse", version("cobbleverse"));
        JsonArray mods = new JsonArray();
        loader.getAllMods().forEach(mod -> mods.add(mod.getMetadata().getId() + "@" + mod.getMetadata().getVersion().getFriendlyString()));
        installation.add("mods", mods);
        JsonArray packs = new JsonArray();
        server.getPackRepository().getSelectedIds().forEach(packs::add);
        installation.add("datapacks", packs);
        snapshot.add("installation", installation);
        JsonArray pokemon = new JsonArray();
        Set<String> ids = new HashSet<>();
        for (Species species : PokemonSpecies.getSpecies()) {
            JsonObject item = new JsonObject();
            String id = species.getResourceIdentifier().toString();
            if (!ids.add(id)) throw new IllegalStateException("Duplicate species ID");
            item.addProperty("id", id);
            if (species.getNationalPokedexNumber() > 0) item.addProperty("dex_number", species.getNationalPokedexNumber());
            item.addProperty("name", species.getName());
            item.addProperty("primary_type", species.getPrimaryType().getName());
            if (species.getSecondaryType() != null) item.addProperty("secondary_type", species.getSecondaryType().getName());
            item.addProperty("source_mod", species.getResourceIdentifier().getNamespace());
            item.addProperty("legendary", species.getLabels().contains("legendary"));
            item.addProperty("mythical", species.getLabels().contains("mythical"));
            item.addProperty("availability", "unconfigured");
            JsonObject details = new JsonObject();
            if (species.getHeight() > 0) details.addProperty("height", species.getHeight());
            if (species.getWeight() > 0) details.addProperty("weight", species.getWeight());
            JsonArray abilities = new JsonArray();
            for (PotentialAbility ability : species.getAbilities()) {
                JsonObject entry = new JsonObject(); entry.addProperty("name", ability.getTemplate().getName());
                entry.addProperty("hidden", ability.getType().getClass().getSimpleName().toLowerCase(Locale.ROOT).contains("hidden"));
                abilities.add(entry);
            }
            details.add("abilities", abilities);
            JsonArray forms = new JsonArray();
            for (FormData form : species.getForms()) {
                JsonObject entry = new JsonObject(); entry.addProperty("pokemon_id", id); entry.addProperty("name", form.getName()); forms.add(entry);
            }
            details.add("forms", forms);
            item.addProperty("has_forms", !forms.isEmpty());
            JsonArray evolutions = new JsonArray();
            for (var evolution : species.getEvolutions()) {
                String targetName = evolution.getResult().getSpecies();
                Species target = targetName == null ? null : PokemonSpecies.getByName(targetName);
                if (target == null) continue;
                JsonObject entry = new JsonObject(); entry.addProperty("pokemon_id", target.getResourceIdentifier().toString());
                entry.addProperty("name", target.getName());
                // Exact loaded requirements, not invented gameplay instructions.
                entry.addProperty("method", evolution.getRequirements().toString().substring(0, Math.min(500, evolution.getRequirements().toString().length())));
                entry.addProperty("direction", "next"); evolutions.add(entry);
            }
            details.add("evolutions", evolutions);
            item.add("details", details); pokemon.add(item);
        }
        if (pokemon.isEmpty() || pokemon.size() > 3000) throw new IllegalStateException("Catalog outside portal limits");
        snapshot.add("pokemon", pokemon);
        return snapshot;
    }
    static String version(String id) {
        return FabricLoader.getInstance().getModContainer(id).map(mod -> mod.getMetadata().getVersion().getFriendlyString()).orElse("not-installed-as-mod");
    }
}
