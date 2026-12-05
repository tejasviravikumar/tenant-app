package com.teyatowers;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:sqlite:file:teya-schema-test?mode=memory&cache=shared",
        "app.jwt.secret=integration-test-secret-with-at-least-32-bytes",
        "app.expo-push.enabled=false",
        "logging.level.root=WARN"
})
@AutoConfigureMockMvc
class SchemaInitializationTest {
    @Autowired private JdbcTemplate jdbc;
    @Autowired private MockMvc mvc;

    @Test
    void initializesTheFiveHousesAndPaymentTablesInAnIsolatedSqliteDatabase() {
        assertEquals(5, jdbc.queryForObject("SELECT COUNT(*) FROM houses", Integer.class));
        assertEquals(1, jdbc.queryForObject(
                "SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='payment_submissions'", Integer.class));
        assertEquals(1, jdbc.queryForObject(
                "SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='payment_verification_events'", Integer.class));
    }

    @Test
    void onlyOwnerCanViewAndReviewOwnerPayments() throws Exception {
        mvc.perform(get("/api/v1/owner/payments")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_TENANT"))))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/owner/payments")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN"))))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/owner/payments")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_OWNER"))))
                .andExpect(status().isOk());
        mvc.perform(post("/api/v1/owner/payments/payment-1/verification")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_TENANT")))
                        .contentType("application/json")
                        .content("{\"decision\":\"VERIFIED\"}"))
                .andExpect(status().isForbidden());
    }
}
