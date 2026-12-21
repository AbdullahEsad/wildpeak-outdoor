package com.shopease.repository;

import com.shopease.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    /** Only products that were not deleted (hidden). */
    List<Product> findByActiveTrueOrderByIdDesc();

    List<Product> findByActiveTrueAndNameContainingIgnoreCaseOrderByIdDesc(String name);

    Optional<Product> findByIdAndActiveTrue(Long id);

    boolean existsByIdAndActiveTrue(Long id);

    boolean existsByName(String name);

    /**
     * Loads a product and locks the row until the transaction ends.
     * Used at checkout so two customers cannot buy the last item at the same time.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id = :id and p.active = true")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);
}
