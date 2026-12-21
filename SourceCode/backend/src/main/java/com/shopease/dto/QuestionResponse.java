package com.shopease.dto;

import com.shopease.entity.Question;

import java.time.LocalDateTime;

public record QuestionResponse(
        Long id,
        Long productId,
        String productName,
        String askedBy,
        String questionText,
        String answerText,
        String answeredBy,
        boolean answered,
        LocalDateTime createdAt,
        LocalDateTime answeredAt
) {
    public static QuestionResponse from(Question q) {
        return new QuestionResponse(
                q.getId(),
                q.getProduct().getId(),
                q.getProduct().getName(),
                q.getUser().getFullName(),
                q.getQuestionText(),
                q.getAnswerText(),
                q.getAnsweredBy() != null ? q.getAnsweredBy().getFullName() : null,
                q.isAnswered(),
                q.getCreatedAt(),
                q.getAnsweredAt());
    }
}
