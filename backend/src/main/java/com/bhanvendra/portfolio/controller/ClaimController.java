package com.bhanvendra.portfolio.controller;

import com.bhanvendra.portfolio.dto.ClaimResponse;
import com.bhanvendra.portfolio.service.ClaimService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {
    private final ClaimService service;

    public ClaimController(ClaimService service) {
        this.service = service;
    }

    @GetMapping("/{id}")
    public ClaimResponse get(@PathVariable("id") long id, @RequestParam(name = "cached", defaultValue = "false") boolean cached) {
        return cached ? service.findCachedClaim(id) : service.findClaim(id);
    }
}
