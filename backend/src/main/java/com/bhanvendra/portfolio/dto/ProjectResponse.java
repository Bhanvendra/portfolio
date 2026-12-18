package com.bhanvendra.portfolio.dto;

import java.util.List;

public record ProjectResponse(
        String id,
        String title,
        String org,
        String category,
        String categoryLabel,
        String metric,
        int impactScore,
        int yearOrder,
        String summary,
        List<String> stack,
        List<String> pipeline,
        List<String> highlights,
        String ctaHref,
        String ctaLabel) {}
