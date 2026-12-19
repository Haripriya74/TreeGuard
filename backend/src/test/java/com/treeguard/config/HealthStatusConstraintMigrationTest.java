package com.treeguard.config;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

class HealthStatusConstraintMigrationTest {

    @Test
    void removesOutdatedHealthStatusCheckAndPreservesOtherChecks() throws Exception {
        DriverManagerDataSource dataSource = new DriverManagerDataSource(
                "jdbc:h2:mem:health_status_migration_test;DB_CLOSE_DELAY=-1", "sa", "");
        JdbcTemplate jdbcTemplate = new JdbcTemplate(dataSource);
        jdbcTemplate.execute("""
                CREATE TABLE health_records (
                    id INTEGER,
                    predicted_health VARCHAR(20),
                    CONSTRAINT old_health_status_check
                        CHECK (predicted_health IN ('HEALTHY', 'STRESSED', 'UNHEALTHY', 'DEAD')),
                    CONSTRAINT positive_id_check CHECK (id > 0)
                )
                """);
        jdbcTemplate.execute("""
                CREATE TABLE monitoring_records (
                    id INTEGER,
                    health_status VARCHAR(20),
                    CONSTRAINT old_monitoring_status_check
                        CHECK (health_status IN ('HEALTHY', 'STRESSED', 'UNHEALTHY', 'DEAD'))
                )
                """);

        HealthStatusConstraintMigration migration =
                new HealthStatusConstraintMigration(jdbcTemplate);
        migration.migrate();
        migration.migrate();

        jdbcTemplate.update(
                "INSERT INTO health_records (id, predicted_health) VALUES (?, ?)", 1, "UNKNOWN");
        assertEquals(1, jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM health_records WHERE predicted_health = 'UNKNOWN'",
                Integer.class));
        jdbcTemplate.update(
                "INSERT INTO monitoring_records (id, health_status) VALUES (?, ?)", 1, "UNKNOWN");
        assertThrows(DataIntegrityViolationException.class, () -> jdbcTemplate.update(
                "INSERT INTO health_records (id, predicted_health) VALUES (?, ?)", -1, "HEALTHY"));
    }
}
