package com.shopease.repository;

import com.shopease.entity.Question;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    @EntityGraph(attributePaths = {"product", "user", "answeredBy"})
    List<Question> findByProductIdOrderByCreatedAtDesc(Long productId);

    @EntityGraph(attributePaths = {"product", "user", "answeredBy"})
    List<Question> findByUserIdOrderByCreatedAtDesc(Long userId);

    @EntityGraph(attributePaths = {"product", "user", "answeredBy"})
    List<Question> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"product", "user", "answeredBy"})
    List<Question> findByAnswerTextIsNullOrderByCreatedAtDesc();
}
