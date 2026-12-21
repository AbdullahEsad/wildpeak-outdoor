package com.shopease.service;

import com.shopease.dto.AnswerRequest;
import com.shopease.dto.QuestionRequest;
import com.shopease.dto.QuestionResponse;
import com.shopease.entity.Product;
import com.shopease.entity.Question;
import com.shopease.entity.User;
import com.shopease.exception.ResourceNotFoundException;
import com.shopease.repository.ProductRepository;
import com.shopease.repository.QuestionRepository;
import com.shopease.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public QuestionService(QuestionRepository questionRepository, ProductRepository productRepository,
                           UserRepository userRepository) {
        this.questionRepository = questionRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> forProduct(Long productId) {
        if (!productRepository.existsByIdAndActiveTrue(productId)) {
            throw new ResourceNotFoundException("Ürün bulunamadı: " + productId);
        }
        return questionRepository.findByProductIdOrderByCreatedAtDesc(productId)
                .stream().map(QuestionResponse::from).toList();
    }

    @Transactional
    public QuestionResponse ask(Long productId, String email, QuestionRequest request) {
        Product product = productRepository.findByIdAndActiveTrue(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Ürün bulunamadı: " + productId));
        User user = findUser(email);

        Question question = new Question();
        question.setProduct(product);
        question.setUser(user);
        question.setQuestionText(request.questionText().trim());
        return QuestionResponse.from(questionRepository.save(question));
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> myQuestions(String email) {
        User user = findUser(email);
        return questionRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(QuestionResponse::from).toList();
    }

    /** Admin inbox. unansweredOnly=true shows only the questions that still need a reply. */
    @Transactional(readOnly = true)
    public List<QuestionResponse> inbox(boolean unansweredOnly) {
        List<Question> questions = unansweredOnly
                ? questionRepository.findByAnswerTextIsNullOrderByCreatedAtDesc()
                : questionRepository.findAllByOrderByCreatedAtDesc();
        return questions.stream().map(QuestionResponse::from).toList();
    }

    @Transactional
    public QuestionResponse answer(Long questionId, String adminEmail, AnswerRequest request) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Soru bulunamadı: " + questionId));
        question.setAnswerText(request.answerText().trim());
        question.setAnsweredBy(findUser(adminEmail));
        question.setAnsweredAt(LocalDateTime.now());
        return QuestionResponse.from(question);
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı"));
    }
}
