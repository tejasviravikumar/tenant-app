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
        "spring.datasource.url=jdbc:h2:mem:teya-test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
        "spring.sql.init.schema-locations=classpath:test-schema.sql",
        "app.jwt.secret=integration-test-secret-with-at-least-32-bytes",
        "app.expo-push.enabled=false",
        "logging.level.root=WARN"
})
@AutoConfigureMockMvc
class SchemaInitializationTest {
    @Autowired private JdbcTemplate jdbc;
    @Autowired private MockMvc mvc;

    @Test
    void initializesTheFiveHousesAndPaymentTablesInAnIsolatedTestDatabase() {
        assertEquals(5, jdbc.queryForObject("SELECT COUNT(*) FROM houses", Integer.class));
        assertEquals(1, jdbc.queryForObject(
                "SELECT COUNT(*) FROM information_schema.tables WHERE table_name='PAYMENT_SUBMISSIONS'", Integer.class));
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

    @Test
    void tenantManagementIsAdminOnly() throws Exception {
        mvc.perform(get("/api/v1/admin/tenants").with(jwt().authorities(new SimpleGrantedAuthority("ROLE_OWNER"))))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/admin/tenants").with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN"))))
                .andExpect(status().isOk());
    }

    @Test
    void forcedPasswordChangeBlocksProtectedFeatures() throws Exception {
        mvc.perform(get("/api/v1/users/me").with(jwt().jwt(token -> token.claim("password_change_required", true))))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/v1/auth/change-password")
                        .with(jwt().jwt(token -> token.claim("password_change_required", true)))
                        .contentType("application/json").content("{}"))
                .andExpect(status().isBadRequest());
    }
}
