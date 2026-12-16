package com.bhanvendra.portfolio.exception;


public class ClaimNotFoundException extends RuntimeException {
    public ClaimNotFoundException(long id) {
        super("Claim " + id + " not found");
    }
}
