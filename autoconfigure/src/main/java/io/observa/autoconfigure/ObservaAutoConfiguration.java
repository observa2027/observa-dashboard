package io.observa.autoconfigure;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@AutoConfiguration
@ConditionalOnProperty(
        prefix = "observa",
        name = "enabled",
        havingValue = "true"
)
@EnableConfigurationProperties(ObservaProperties.class)
public class ObservaAutoConfiguration {

}