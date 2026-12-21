package com.shopease.controller;

import com.shopease.dto.QuestionRequest;
import com.shopease.dto.QuestionResponse;
import com.shopease.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Customer side of the product Q&A. */
@RestController
@RequestMapping("/api")
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    /** Public: everybody can read the questions and answers of a product. */
    @GetMapping("/products/{productId}/questions")
    public List<QuestionResponse> forProduct(@PathVariable Long productId) {
        return questionService.forProduct(productId);
    }

    /** Needs login. */
    @PostMapping("/products/{productId}/questions")
    @ResponseStatus(HttpStatus.CREATED)
    public QuestionResponse ask(@PathVariable Long productId, Authentication auth,
                                @Valid @RequestBody QuestionRequest request) {
        return questionService.ask(productId, auth.getName(), request);
    }

    /** The logged-in user's own questions and the answers they received. */
    @GetMapping("/questions/my")
    public List<QuestionResponse> myQuestions(Authentication auth) {
        return questionService.myQuestions(auth.getName());
    }
}
