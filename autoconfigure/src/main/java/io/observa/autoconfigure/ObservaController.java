package io.observa.autoconfigure;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("${observa.dashboard-test:/test}")
public class ObservaController {

    @GetMapping
    public Map<String, Object> dashboard() {

        log.debug("Observa dashboard accessed");

        return Map.of(
                "name", "Observa",
                "status", "UP",
                "message", "Observa monitoring is running"
        );
    }
}
