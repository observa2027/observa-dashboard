package io.observa.autoconfigure;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.web.servlet.DispatcherServlet;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Slf4j
@AutoConfiguration
@ConditionalOnProperty(
        prefix = "observa",
        name = "enabled",
        havingValue = "true"
)
@ConditionalOnWebApplication(
        type = ConditionalOnWebApplication.Type.SERVLET
)
@ConditionalOnClass(DispatcherServlet.class)
public class ObservaMvcAutoConfiguration implements WebMvcConfigurer {

    private final ObservaProperties properties;

    public ObservaMvcAutoConfiguration(ObservaProperties properties) {
        this.properties = properties;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String path = properties.getDashboardPath();
        log.info("Adding resource handler for Observa dashboard at path: {}", path);
        if (!path.startsWith("/")) {
            path = "/" + path;
        }

        path = path.replaceAll("/+$", "");

        registry.addResourceHandler(path, path + "/**")
                .addResourceLocations("classpath:/static/observa/");
    }
}