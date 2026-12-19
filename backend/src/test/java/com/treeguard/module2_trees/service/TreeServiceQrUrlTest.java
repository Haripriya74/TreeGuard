package com.treeguard.module2_trees.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class TreeServiceQrUrlTest {

    @Test
    void acceptsReachableHttpAndHttpsBaseUrls() {
        assertEquals("http://192.168.1.25:5173",
                TreeService.validateFrontendBaseUrl("http://192.168.1.25:5173/"));
        assertEquals("https://trees.example.org/app",
                TreeService.validateFrontendBaseUrl("https://trees.example.org/app/"));
    }

    @Test
    void rejectsLocalhostAndMalformedBaseUrls() {
        assertThrows(IllegalArgumentException.class,
                () -> TreeService.validateFrontendBaseUrl("http://localhost:5173"));
        assertThrows(IllegalArgumentException.class,
                () -> TreeService.validateFrontendBaseUrl("http://127.0.0.1:5173"));
        assertThrows(IllegalArgumentException.class,
                () -> TreeService.validateFrontendBaseUrl("ftp://trees.example.org"));
    }
}
