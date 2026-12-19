package com.treeguard.config;

import java.util.List;
import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class HealthStatusConstraintMigration implements ApplicationRunner {

    private static final Logger logger =
            LoggerFactory.getLogger(HealthStatusConstraintMigration.class);

    private static final String H2_CHECK_CONSTRAINTS_SQL = """
            SELECT tc.CONSTRAINT_NAME, tc.TABLE_NAME, cc.CHECK_CLAUSE
            FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS tc
            JOIN INFORMATION_SCHEMA.CHECK_CONSTRAINTS cc
              ON tc.CONSTRAINT_CATALOG = cc.CONSTRAINT_CATALOG
             AND tc.CONSTRAINT_SCHEMA = cc.CONSTRAINT_SCHEMA
             AND tc.CONSTRAINT_NAME = cc.CONSTRAINT_NAME
            WHERE tc.TABLE_SCHEMA = CURRENT_SCHEMA()
              AND UPPER(tc.TABLE_NAME) IN ('HEALTH_RECORDS', 'MONITORING_RECORDS')
              AND tc.CONSTRAINT_TYPE = 'CHECK'
            """;
    private static final String MYSQL_CHECK_CONSTRAINTS_SQL = """
            SELECT tc.CONSTRAINT_NAME, tc.TABLE_NAME, cc.CHECK_CLAUSE
            FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS tc
            JOIN INFORMATION_SCHEMA.CHECK_CONSTRAINTS cc
              ON tc.CONSTRAINT_SCHEMA = cc.CONSTRAINT_SCHEMA
             AND tc.CONSTRAINT_NAME = cc.CONSTRAINT_NAME
            WHERE tc.TABLE_SCHEMA = DATABASE()
              AND UPPER(tc.TABLE_NAME) IN ('HEALTH_RECORDS', 'MONITORING_RECORDS')
              AND tc.CONSTRAINT_TYPE = 'CHECK'
            """;

    private final JdbcTemplate jdbcTemplate;

    public HealthStatusConstraintMigration(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        migrate();
    }

    void migrate() {
        String databaseProduct = jdbcTemplate.execute(
                (org.springframework.jdbc.core.ConnectionCallback<String>) connection ->
                        connection.getMetaData().getDatabaseProductName())
                .toLowerCase(Locale.ROOT);
        boolean isH2 = databaseProduct.contains("h2");
        boolean isMySql = databaseProduct.contains("mysql");
        if (!isH2 && !isMySql) {
            return;
        }

        List<Constraint> outdatedConstraints = jdbcTemplate.query(
                isH2 ? H2_CHECK_CONSTRAINTS_SQL : MYSQL_CHECK_CONSTRAINTS_SQL,
                (resultSet, rowNumber) -> new Constraint(
                        resultSet.getString("CONSTRAINT_NAME"),
                        resultSet.getString("TABLE_NAME"),
                        resultSet.getString("CHECK_CLAUSE")))
                .stream()
                .filter(constraint -> {
                    String table = constraint.table().toUpperCase(Locale.ROOT);
                    String statusColumn = "HEALTH_RECORDS".equals(table)
                            ? "predicted_health" : "health_status";
                    return constraint.checkClause().toLowerCase(Locale.ROOT).contains(statusColumn)
                            && !constraint.checkClause().toUpperCase(Locale.ROOT).contains("'UNKNOWN'");
                })
                .toList();

        for (Constraint constraint : outdatedConstraints) {
            if (isH2) {
                String escapedName = constraint.name().replace("\"", "\"\"");
                jdbcTemplate.execute("ALTER TABLE " + constraint.table()
                        + " DROP CONSTRAINT \"" + escapedName + "\"");
            } else {
                String escapedName = constraint.name().replace("`", "``");
                jdbcTemplate.execute("ALTER TABLE `" + constraint.table()
                        + "` DROP CHECK `" + escapedName + "`");
            }
            logger.info("Removed outdated health status constraint {}.{}",
                    constraint.table(), constraint.name());
        }
    }

    private record Constraint(String name, String table, String checkClause) {}
}
