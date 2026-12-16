package com.bhanvendra.portfolio.service;

import com.bhanvendra.portfolio.exception.ClaimNotFoundException;
import com.bhanvendra.portfolio.model.Claim;
import com.bhanvendra.portfolio.repository.ClaimRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ClaimServiceTest {
    private final ClaimRepository repository = mock(ClaimRepository.class);
    private final ClaimService service = new ClaimService(repository);

    @Test
    void mapsClaimToResponse() {
        when(repository.findById(101)).thenReturn(Optional.of(new Claim(101, "APPROVED", "secret")));
        assertEquals("APPROVED", service.findClaim(101).status());
    }

    @Test
    void throwsWhenClaimIsMissing() {
        when(repository.findById(9)).thenReturn(Optional.empty());
        assertThrows(ClaimNotFoundException.class, () -> service.findClaim(9));
    }
}
