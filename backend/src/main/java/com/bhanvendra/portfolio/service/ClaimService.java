package com.bhanvendra.portfolio.service;

import com.bhanvendra.portfolio.dto.ClaimResponse;
import com.bhanvendra.portfolio.exception.ClaimNotFoundException;
import com.bhanvendra.portfolio.repository.ClaimRepository;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
public class ClaimService {
    private final ClaimRepository repository;

    public ClaimService(ClaimRepository repository) {
        this.repository = repository;
    }

    public ClaimResponse findClaim(long id) {
        return repository.findById(id)
                .map(c -> new ClaimResponse(c.id(), c.status()))
                .orElseThrow(() -> new ClaimNotFoundException(id));
    }

    @Cacheable(cacheNames = "claims", sync = true)
    public ClaimResponse findCachedClaim(long id) {
        return findClaim(id);
    }
}
