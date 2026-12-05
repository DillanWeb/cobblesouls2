package com.cobblesouls.integration;

import com.google.gson.Gson;
import java.nio.file.Files;
import java.nio.file.Path;

public final class Configuration {
    public String endpoint = "https://cobblesouls2.lovable.app";
    public String secretEnvironment = "COBBLESOULS_SYNC_SECRET";
    public boolean enabled = false;
    // Offline-mode is deliberately denied: integrate an authentication provider before enabling it.
    public transient String secret;
    public static Configuration load(Path path) throws Exception {
        Gson gson = new Gson();
        if (!Files.exists(path)) {
            Files.createDirectories(path.getParent());
            Files.writeString(path, gson.toJson(new Configuration()));
        }
        Configuration config = gson.fromJson(Files.readString(path), Configuration.class);
        if (config == null) throw new IllegalArgumentException("Invalid configuration");
        Security.validateEndpoint(config.endpoint);
        config.secret = System.getenv(config.secretEnvironment);
        if (config.enabled && (config.secret == null || config.secret.length() < 64))
            throw new IllegalArgumentException("Set the shared secret in the server environment (64+ characters)");
        return config;
    }
}
