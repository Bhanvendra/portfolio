package com.bhanvendra.portfolio.service;

import com.bhanvendra.portfolio.model.Claim;
import com.bhanvendra.portfolio.repository.ClaimRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@SpringJUnitConfig(ClaimServiceCachingTest.Config.class)
class ClaimServiceCachingTest {

    @Configuration
    @EnableCaching
    static class Config {
        @Bean
        CacheManager cacheManager() {
            return new ConcurrentMapCacheManager("claims");
        }

        @Bean
        ClaimRepository claimRepository() {
            return mock(ClaimRepository.class);
        }

        @Bean
        ClaimService claimService(ClaimRepository repository) {
            return new ClaimService(repository);
        }
    }

    @Autowired
    private ClaimService service;

    @Autowired
    private ClaimRepository repository;

    @Test
    void cachesRepeatedFindCachedClaimCalls() {
        when(repository.findById(101L)).thenReturn(Optional.of(new Claim(101L, "APPROVED", "internal")));

        var first = service.findCachedClaim(101L);
        var second = service.findCachedClaim(101L);

        assertEquals("APPROVED", first.status());
        assertEquals("APPROVED", second.status());
        verify(repository, times(1)).findById(101L);
    }
}
