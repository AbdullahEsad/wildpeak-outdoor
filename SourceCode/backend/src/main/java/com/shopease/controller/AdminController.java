package com.shopease.controller;

import com.shopease.dto.AnswerRequest;
import com.shopease.dto.QuestionResponse;
import com.shopease.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Everything under /api/admin is ADMIN-only (see SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final QuestionService questionService;

    public AdminController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @GetMapping("/questions")
    public List<QuestionResponse> inbox(@RequestParam(defaultValue = "false") boolean unansweredOnly) {
        return questionService.inbox(unansweredOnly);
    }

    @PutMapping("/questions/{id}/answer")
    public QuestionResponse answer(@PathVariable Long id, Authentication auth,
                                   @Valid @RequestBody AnswerRequest request) {
        return questionService.answer(id, auth.getName(), request);
    }
}
