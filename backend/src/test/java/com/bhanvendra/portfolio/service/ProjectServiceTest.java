package com.bhanvendra.portfolio.service;

import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ProjectServiceTest {
    private final ProjectService service = new ProjectService();

    @Test
    void returnsAllSevenUniqueProjects() {
        var projects = service.findAll();
        assertEquals(7, projects.size());
        Set<String> ids = new HashSet<>();
        for (var project : projects) {
            assertTrue(ids.add(project.id()), "Duplicate project id: " + project.id());
            assertFalse(project.stack().isEmpty());
            assertFalse(project.pipeline().isEmpty());
            assertFalse(project.highlights().isEmpty());
        }
    }

    @Test
    void includesGithubProfileLinksWithCanonicalCasing() {
        var githubLinks = service.findAll().stream()
                .map(p -> p.ctaHref())
                .filter(href -> href.startsWith("https://github.com/"))
                .toList();
        assertFalse(githubLinks.isEmpty());
        assertTrue(githubLinks.stream().allMatch(href -> href.startsWith("https://github.com/Bhanvendra/")));
    }
}
