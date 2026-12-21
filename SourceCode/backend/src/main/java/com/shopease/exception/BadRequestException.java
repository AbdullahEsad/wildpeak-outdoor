package com.shopease.exception;

/** Business rule violations, e.g. not enough stock or an email that is already registered. */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
