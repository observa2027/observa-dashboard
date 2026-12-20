package io.observa.autoconfigure;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "observa")
public class ObservaProperties {

    /**
     * Enables or disables Observa monitoring.
     */
    private boolean enabled = false;

    /**
     * Dashboard URL path.
     */
    private String dashboardPath = "/observa";

}
