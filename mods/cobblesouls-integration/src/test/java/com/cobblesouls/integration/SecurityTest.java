package com.cobblesouls.integration;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class SecurityTest {
    @Test void rejectsInsecureOriginsAndCredentials() {
        for (String value : new String[]{"http://example.com", "https://user:pass@example.com", "https://example.com/path", "https://example.com?token=x"})
            assertThrows(IllegalArgumentException.class, () -> Security.validateEndpoint(value));
        assertEquals("cobblesouls2.lovable.app", Security.validateEndpoint("https://cobblesouls2.lovable.app").getHost());
    }
    @Test void hmacUsesExactRawBodyAndTimestamp() throws Exception {
        assertEquals("sha256=4a24ada04cb3e7685edcc66fe07511f29c431cb75c1481d2345510f400f6e79a", Security.sign("test-key", "1796400000", "{}"));
        assertNotEquals(Security.sign("test-key", "1796400000", "{}"), Security.sign("test-key", "1796400000", "{ }"));
    }
    @Test void retryHasBoundedExponentialDelay() {
        assertEquals(2, Security.retryDelay(1)); assertEquals(256, Security.retryDelay(99));
    }
}
