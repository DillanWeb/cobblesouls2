package com.cobblesouls.integration;

import com.google.gson.*;
import com.google.gson.reflect.TypeToken;
import com.mojang.brigadier.arguments.BoolArgumentType;
import com.mojang.brigadier.arguments.StringArgumentType;
import net.fabricmc.api.ModInitializer;
import net.fabricmc.fabric.api.command.v2.CommandRegistrationCallback;
import net.fabricmc.fabric.api.event.lifecycle.v1.*;
import net.fabricmc.fabric.api.networking.v1.ServerPlayConnectionEvents;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.commands.Commands;
import net.minecraft.network.chat.Component;
import net.minecraft.server.MinecraftServer;
import net.minecraft.server.level.ServerPlayer;
import org.slf4j.*;
import java.nio.file.*;
import java.time.Instant;
import java.util.*;

public final class IntegrationMod implements ModInitializer {
    private static final Logger LOG = LoggerFactory.getLogger("cobblesouls-integration");
    private final Map<UUID, PlayerExporter.Consent> consents = new HashMap<>();
    private final Map<UUID, Long> linkCooldowns = new HashMap<>();
    private final Gson gson = new Gson();
    private DurableTransport transport;
    private Path consentFile;
    private int ticks;
    @Override public void onInitialize() {
        CommandRegistrationCallback.EVENT.register((dispatcher, registry, environment) -> dispatcher.register(
            Commands.literal("cobblesouls")
              .then(Commands.literal("link").executes(ctx -> link(ctx.getSource().getPlayerOrException(), null))
                .then(Commands.argument("code", StringArgumentType.word()).executes(ctx -> link(ctx.getSource().getPlayerOrException(), StringArgumentType.getString(ctx, "code")))))
              .then(Commands.literal("privacy")
                .then(Commands.argument("scope", StringArgumentType.word())
                  .then(Commands.argument("enabled", BoolArgumentType.bool()).executes(ctx -> {
                      ServerPlayer player = ctx.getSource().getPlayerOrException();
                      if (transport == null) { player.sendSystemMessage(Component.literal("Integração ainda não configurada.")); return 0; }
                      PlayerExporter.Consent consent = consent(player);
                      boolean enabled = BoolArgumentType.getBool(ctx, "enabled");
                      switch (StringArgumentType.getString(ctx, "scope")) {
                          case "profile" -> consent.profile = enabled;
                          case "stats" -> consent.stats = enabled;
                          case "collection" -> consent.collection = enabled;
                          default -> { player.sendSystemMessage(Component.literal("Use profile, stats ou collection.")); return 0; }
                      }
                      transport.persist(consentFile, gson.toJson(consents));
                      snapshot(player, true, true);
                      player.sendSystemMessage(Component.literal("Preferência atualizada; sincronização solicitada.")); return 1;
                  }))))
        ));
        ServerLifecycleEvents.SERVER_STARTED.register(server -> {
            try {
                Configuration config = Configuration.load(FabricLoader.getInstance().getConfigDir().resolve("cobblesouls-integration.json"));
                if (!config.enabled) { LOG.info("CobbleSouls integration disabled; configure the server secret before enabling"); return; }
                if (!server.usesAuthentication()) {
                    LOG.error("CobbleSouls integration requires online-mode; an offline authentication adapter must be installed first"); return;
                }
                Path root = FabricLoader.getInstance().getConfigDir().resolve("cobblesouls-integration");
                consentFile = root.resolve("consent.json");
                if (Files.exists(consentFile)) {
                    Map<UUID, PlayerExporter.Consent> saved = gson.fromJson(Files.readString(consentFile), new TypeToken<Map<UUID, PlayerExporter.Consent>>() {}.getType());
                    if (saved != null) consents.putAll(saved);
                }
                transport = new DurableTransport(config, root.resolve("outbox"), LOG);
                catalog(server); heartbeat(server, true);
            } catch (Exception e) { LOG.error("CobbleSouls integration initialization rejected; review configuration and storage permissions"); }
        });
        ServerLifecycleEvents.END_DATA_PACK_RELOAD.register((server, manager, success) -> { if (success) catalog(server); });
        ServerTickEvents.END_SERVER_TICK.register(server -> {
            if (transport == null || ++ticks < 1200) return;
            ticks = 0; heartbeat(server, true);
            server.getPlayerList().getPlayers().forEach(player -> snapshot(player, true, false));
        });
        ServerPlayConnectionEvents.JOIN.register((handler, sender, server) -> snapshot(handler.player, true, false));
        ServerPlayConnectionEvents.DISCONNECT.register((handler, server) -> { snapshot(handler.player, false, false); linkCooldowns.remove(handler.player.getUUID()); });
        ServerLifecycleEvents.SERVER_STOPPING.register(server -> {
            if (transport != null) { heartbeat(server, false); transport.close(); transport = null; }
        });
    }
    private PlayerExporter.Consent consent(ServerPlayer player) {
        return consents.computeIfAbsent(player.getUUID(), ignored -> new PlayerExporter.Consent());
    }
    private void catalog(MinecraftServer server) {
        if (transport == null) return;
        try { transport.submit(CatalogExporter.export(server)); }
        catch (Exception e) { LOG.error("CobbleSouls catalog export rejected; no partial catalog sent"); }
    }
    private void snapshot(ServerPlayer player, boolean online, boolean revocation) {
        if (transport == null) return;
        PlayerExporter.Consent preference = consent(player);
        if (!preference.profile && !revocation) return;
        try { transport.submit(PlayerExporter.export(player, preference, online)); }
        catch (Exception e) { LOG.error("CobbleSouls player snapshot rejected; no partial collection sent"); }
    }
    private void heartbeat(MinecraftServer server, boolean online) {
        JsonObject p = new JsonObject(); p.addProperty("kind", "heartbeat"); p.addProperty("server_id", "cobblesouls");
        p.addProperty("observed_at", Instant.now().toString()); p.addProperty("online", online);
        p.addProperty("online_players", online ? server.getPlayerList().getPlayerCount() : 0);
        p.addProperty("max_players", server.getPlayerList().getMaxPlayers());
        p.addProperty("minecraft_version", CatalogExporter.version("minecraft")); p.addProperty("mod_version", CatalogExporter.version("cobblesouls-integration"));
        if (transport != null) transport.submit(p);
    }
    private int link(ServerPlayer player, String code) {
        MinecraftServer server = player.getServer();
        if (transport == null || server == null || !server.usesAuthentication()) {
            player.sendSystemMessage(Component.literal("Integração indisponível ou sessão não autenticada.")); return 0;
        }
        long now = System.currentTimeMillis();
        if (now - linkCooldowns.getOrDefault(player.getUUID(), 0L) < 60000) {
            player.sendSystemMessage(Component.literal("Aguarde um minuto antes de tentar novamente.")); return 0;
        }
        if (code != null && !code.matches("CS-[A-F0-9]{20}")) {
            player.sendSystemMessage(Component.literal("Código inválido.")); return 0;
        }
        linkCooldowns.put(player.getUUID(), now);
        JsonObject p = new JsonObject(); p.addProperty("kind", code == null ? "link_init" : "link_confirm");
        p.addProperty("server_id", "cobblesouls"); p.addProperty("event_id", UUID.randomUUID().toString());
        p.addProperty("player_uuid", player.getUUID().toString()); p.addProperty("nickname", player.getGameProfile().getName());
        p.addProperty("identity_mode", "online"); p.addProperty("player_authenticated", true);
        if (code != null) p.addProperty("code", code);
        transport.requestLink(p, response -> server.execute(() -> {
            ServerPlayer current = server.getPlayerList().getPlayer(player.getUUID());
            // Do not disclose a code to a reconnected/different player session.
            if (current != player) return;
            String status = response.has("status") ? response.get("status").getAsString() : "unavailable";
            String message = switch (status) {
                case "created" -> "Seu código: " + response.get("code").getAsString() + ". Confirme em Minha Conta → Vincular Minecraft. Validade: 10 minutos.";
                case "confirmed" -> "Conta vinculada com sucesso!";
                case "already_linked" -> "Esta conta já está vinculada.";
                case "rate_limited" -> "Muitas tentativas. Aguarde quinze minutos.";
                default -> "Não foi possível concluir. Verifique o código ou gere um novo em um minuto.";
            };
            current.sendSystemMessage(Component.literal(message));
        }));
        return 1;
    }
}
