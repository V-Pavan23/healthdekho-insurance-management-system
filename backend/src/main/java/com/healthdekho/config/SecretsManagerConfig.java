
package com.healthdekho.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.zaxxer.hikari.HikariDataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.secretsmanager.SecretsManagerClient;
import software.amazon.awssdk.services.secretsmanager.model.GetSecretValueRequest;

import javax.sql.DataSource;

@Configuration
@Profile("prod")
public class SecretsManagerConfig {

    @Value("${aws.secretsmanager.secret-name}")
    private String secretName;

    @Value("${spring.ai.bedrock.aws.region}")
    private String region;

    @Bean
    public DataSource dataSource() {

        try (SecretsManagerClient client =
                     SecretsManagerClient.builder()
                             .region(Region.of(region))
                             .build()) {

            String secret = client.getSecretValue(
                    GetSecretValueRequest.builder()
                            .secretId(secretName)
                            .build()
            ).secretString();

            JsonNode credentials =
                    new ObjectMapper().readTree(secret);

            HikariDataSource dataSource =
                    new HikariDataSource();

            dataSource.setJdbcUrl(
                    required(credentials, "SPRING_DATASOURCE_URL"));

            dataSource.setUsername(
                    required(credentials, "SPRING_DATASOURCE_USERNAME"));

            dataSource.setPassword(
                    required(credentials, "SPRING_DATASOURCE_PASSWORD"));

            dataSource.setDriverClassName("org.postgresql.Driver");
            dataSource.setMaximumPoolSize(5);
            dataSource.setMinimumIdle(1);
            dataSource.setConnectionTimeout(30000);

            return dataSource;

        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Unable to initialize production datasource",
                    exception
            );
        }
    }

    private String required(JsonNode credentials, String key) {

        JsonNode value = credentials.get(key);

        if (value == null || !value.isTextual()
                || value.asText().isBlank()) {

            throw new IllegalStateException(
                    "Missing required secret field: " + key
            );
        }

        return value.asText();
    }
}
