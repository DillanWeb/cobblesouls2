package com.cobblesouls.integration;
import com.google.gson.*;
import java.nio.file.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.slf4j.LoggerFactory;
import static org.junit.jupiter.api.Assertions.*;
class DurableTransportTest {
    @TempDir Path root;
    @Test void revokedConsentPurgesPendingAndRejectedPrivateSnapshots() throws Exception {
        Configuration config = new Configuration(); config.endpoint = "https://127.0.0.1"; config.secret = "test-key";
        JsonObject old = JsonParser.parseString("{\"path\":\"/api/public/minecraft/sync\",\"body\":{\"kind\":\"player\",\"version\":1,\"player\":{\"id\":\"player-a\"},\"collection\":[{\"id\":\"private-pokemon\"}]}}").getAsJsonObject();
        Files.writeString(root.resolve("old.json"), old.toString());
        Files.createDirectories(root.resolve("rejected"));
        Files.writeString(root.resolve("rejected/old.json"), old.toString());
        JsonObject revoked = JsonParser.parseString("{\"kind\":\"player\",\"version\":1,\"player\":{\"id\":\"player-a\",\"privacy\":{\"profile\":false,\"collection\":false}},\"collection\":[]}").getAsJsonObject();
        try (var transport = new DurableTransport(config, root, LoggerFactory.getLogger("test"))) {
            transport.submit(revoked);
            long deadline = System.nanoTime() + 5_000_000_000L;
            while (!Files.exists(root.resolve("sequence")) && System.nanoTime() < deadline) Thread.sleep(10);
        }
        assertFalse(Files.exists(root.resolve("old.json")));
        assertFalse(Files.exists(root.resolve("rejected/old.json")));
        Path event = awaitEvent();
        assertFalse(Files.readString(event).contains("private-pokemon"));
    }
    @Test void retainsPayloadAndMonotonicVersionAcrossRestart() throws Exception {
        Configuration config = new Configuration(); config.endpoint = "https://127.0.0.1"; config.secret = "test-key";
        JsonObject payload = new JsonObject(); payload.addProperty("kind", "player"); payload.addProperty("event_id", "00000000-0000-4000-8000-000000000001"); payload.addProperty("version", 1);
        try (var transport = new DurableTransport(config, root, LoggerFactory.getLogger("test"))) {
            transport.submit(payload);
            long deadline = System.nanoTime() + 5_000_000_000L;
            while (!Files.exists(root.resolve("sequence")) && System.nanoTime() < deadline) Thread.sleep(10);
        }
        Path first = awaitEvent();
        JsonObject saved = JsonParser.parseString(Files.readString(first)).getAsJsonObject().getAsJsonObject("body");
        long version = saved.get("version").getAsLong();
        assertEquals("00000000-0000-4000-8000-000000000001", saved.get("event_id").getAsString());
        assertTrue(version > 1);
        try (var transport = new DurableTransport(config, root, LoggerFactory.getLogger("test"))) {
            JsonObject second = payload.deepCopy(); second.addProperty("event_id", "00000000-0000-4000-8000-000000000002"); transport.submit(second);
            long deadline = System.nanoTime() + 5_000_000_000L;
            while (Long.parseLong(Files.readString(root.resolve("sequence"))) <= version && System.nanoTime() < deadline) Thread.sleep(10);
        }
        assertTrue(Long.parseLong(Files.readString(root.resolve("sequence"))) > version);
        assertTrue(Files.exists(first), "Network failure/restart must never delete a pending event");
    }
    private Path awaitEvent() throws Exception {
        long deadline = System.nanoTime() + 5_000_000_000L;
        while (System.nanoTime() < deadline) {
            try (var paths = Files.list(root)) {
                Path event = paths.filter(p -> p.toString().endsWith(".json")).findFirst().orElse(null);
                if (event != null) return event;
            }
            Thread.sleep(10);
        }
        throw new AssertionError("Event was not persisted");
    }
}
