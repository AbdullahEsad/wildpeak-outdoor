package com.shopease.dto;

import com.shopease.entity.User;

public record AuthResponse(String token, Long userId, String fullName, String email, String role) {

    public static AuthResponse of(String token, User user) {
        return new AuthResponse(token, user.getId(), user.getFullName(), user.getEmail(), user.getRole().name());
    }
}
