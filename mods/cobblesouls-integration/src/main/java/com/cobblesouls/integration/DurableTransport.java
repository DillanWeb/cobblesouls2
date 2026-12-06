package com.cobblesouls.integration;

import com.google.gson.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.nio.file.attribute.PosixFilePermissions;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.function.Consumer;
import org.slf4j.Logger;

/** One background worker; no network or disk writes on the Minecraft tick thread. */
public final class DurableTransport implements AutoCloseable {
    private final Configuration config;
    private final Path directory;
    private final Logger logger;
    private final ScheduledExecutorService worker = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread thread = new Thread(r, "cobblesouls-sync"); thread.setDaemon(true); return thread;
    });
    private final Semaphore pending = new Semaphore(256);
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5))
            .followRedirects(HttpClient.Redirect.NEVER).build();
    private final Gson gson = new Gson();
    private int failures;
    private long retryAt;
    private long sequence;
    public DurableTransport(Configuration config, Path directory, Logger logger) throws Exception {
        this.config = config; this.directory = directory; this.logger = logger;
        Files.createDirectories(directory);
        try { Files.setPosixFilePermissions(directory, PosixFilePermissions.fromString("rwx------")); }
        catch (UnsupportedOperationException ignored) {}
        Path version = directory.resolve("sequence");
        sequence = Files.exists(version) ? Long.parseLong(Files.readString(version)) : 0;
        worker.scheduleWithFixedDelay(this::drainSafely, 1, 1, TimeUnit.SECONDS);
    }
    public void submit(JsonObject payload) {
        if (!pending.tryAcquire()) { logger.warn("CobbleSouls pending task limit reached; snapshot deferred"); return; }
        worker.execute(() -> {
            try {
                long size;
                try (var files = Files.walk(directory)) {
                    size = files.filter(p -> p.toString().endsWith(".json")).mapToLong(p -> {
                        try { return Files.size(p); } catch (Exception e) { return 0; }
                    }).sum();
                }
                if (size > 64L * 1024 * 1024) { logger.error("CobbleSouls outbox full; check portal connectivity"); return; }
                sequence = Math.max(sequence + 1, System.currentTimeMillis());
                atomicWrite(directory.resolve("sequence"), Long.toString(sequence));
                if (payload.has("version")) payload.addProperty("version", sequence);
                JsonObject envelope = new JsonObject();
                envelope.addProperty("path", "/api/public/minecraft/sync"); envelope.add("body", payload);
                atomicWrite(directory.resolve(String.format("%019d-%s.json", sequence, UUID.randomUUID())), gson.toJson(envelope));
                // A revoked consent must also remove older queued snapshots containing the private collection.
                if (payload.has("player")) {
                    JsonObject player = payload.getAsJsonObject("player");
                    JsonObject privacy = player.getAsJsonObject("privacy");
                    if (privacy != null && (!privacy.get("profile").getAsBoolean() || !privacy.get("collection").getAsBoolean())) {
                        try (var files = Files.list(directory)) {
                            for (Path file : files.filter(p -> p.toString().endsWith(".json")).toList()) {
                                JsonObject older = JsonParser.parseString(Files.readString(file)).getAsJsonObject().getAsJsonObject("body");
                                if (older.has("player") && older.get("version").getAsLong() < sequence
                                        && older.getAsJsonObject("player").get("id").equals(player.get("id"))) Files.delete(file);
                            }
                        }
                    }
                }
            } catch (Exception error) { logger.error("CobbleSouls could not persist event; disk may be unavailable"); }
            finally { pending.release(); }
        });
    }
    public void requestLink(JsonObject payload, Consumer<JsonObject> result) {
        if (!pending.tryAcquire()) { result.accept(error("busy")); return; }
        worker.execute(() -> {
            try {
                HttpResponse<String> response = post("/api/public/minecraft/link", gson.toJson(payload));
                if (response.body().length() > 4096) { result.accept(error("invalid_response")); return; }
                JsonObject body = JsonParser.parseString(response.body()).getAsJsonObject();
                result.accept(body);
            } catch (Exception e) { result.accept(error("unavailable")); }
            finally { pending.release(); }
        });
    }
    public void persist(Path file, String content) {
        if (!pending.tryAcquire()) { logger.error("CobbleSouls preference persistence busy; retry the command"); return; }
        worker.execute(() -> {
            try { atomicWrite(file, content); }
            catch (Exception e) { logger.error("CobbleSouls preference persistence failed"); }
            finally { pending.release(); }
        });
    }
    private HttpResponse<String> post(String path, String body) throws Exception {
        String timestamp = Long.toString(Instant.now().getEpochSecond());
        HttpRequest request = HttpRequest.newBuilder(Security.validateEndpoint(config.endpoint).resolve(path))
                .timeout(Duration.ofSeconds(10)).header("Content-Type", "application/json")
                .header("X-Minecraft-Timestamp", timestamp)
                .header("X-Minecraft-Signature", Security.sign(config.secret, timestamp, body))
                .POST(HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8)).build();
        return client.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
    }
    private void drainSafely() {
        if (System.currentTimeMillis() < retryAt) return;
        try {
            Path next;
            try (var files = Files.list(directory)) { next = files.filter(p -> p.toString().endsWith(".json")).sorted().findFirst().orElse(null); }
            if (next == null) return;
            JsonObject envelope = JsonParser.parseString(Files.readString(next)).getAsJsonObject();
            String body = gson.toJson(envelope.get("body"));
            HttpResponse<String> response = post(envelope.get("path").getAsString(), body);
            int code = response.statusCode();
            if (code == 200) { Files.delete(next); failures = 0; retryAt = 0; }
            else if (code == 429 || code == 401 || code >= 500) {
                retryAt = System.currentTimeMillis() + Math.max(code == 429 ? 60 : 0, Security.retryDelay(++failures)) * 1000;
                logger.warn("CobbleSouls synchronization deferred (HTTP {}); event retained", code);
            } else {
                Path rejected = directory.resolve("rejected"); Files.createDirectories(rejected);
                Files.move(next, rejected.resolve(next.getFileName()), StandardCopyOption.REPLACE_EXISTING);
                logger.error("CobbleSouls rejected event (HTTP {}); retained for operator review", code);
            }
        } catch (Exception error) {
            retryAt = System.currentTimeMillis() + Security.retryDelay(++failures) * 1000;
            logger.warn("CobbleSouls connection unavailable; event retained");
        }
    }
    static JsonObject error(String reason) { JsonObject json = new JsonObject(); json.addProperty("error", reason); return json; }
    static void atomicWrite(Path file, String content) throws Exception {
        Files.createDirectories(file.getParent());
        Path temp = file.resolveSibling(file.getFileName() + ".tmp");
        Files.writeString(temp, content);
        try { Files.setPosixFilePermissions(temp, PosixFilePermissions.fromString("rw-------")); }
        catch (UnsupportedOperationException ignored) {}
        try { Files.move(temp, file, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING); }
        catch (AtomicMoveNotSupportedException e) { Files.move(temp, file, StandardCopyOption.REPLACE_EXISTING); }
    }
    public void close() { worker.shutdown(); }
}
