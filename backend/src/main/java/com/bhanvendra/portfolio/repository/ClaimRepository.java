package com.bhanvendra.portfolio.repository;

import com.bhanvendra.portfolio.model.Claim;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Repository;

/** In-memory demo data with an artificial delay to imitate a slow query. */
@Repository
public class ClaimRepository {
    private final Map<Long, Claim> claims = Map.of(101L, new Claim(101, "APPROVED", "demo record"));

    public Optional<Claim> findById(long id) {
        try {
            Thread.sleep(1500);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        return Optional.ofNullable(claims.get(id));
    }
}
