package com.shopease.service;

import com.shopease.dto.ProductRequest;
import com.shopease.dto.ProductResponse;
import com.shopease.dto.StockUpdateRequest;
import com.shopease.entity.Product;
import com.shopease.exception.ResourceNotFoundException;
import com.shopease.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> list(String search, String category) {
        List<Product> products = (search == null || search.isBlank())
                ? productRepository.findByActiveTrueOrderByIdDesc()
                : productRepository.findByActiveTrueAndNameContainingIgnoreCaseOrderByIdDesc(search.trim());
        return products.stream()
                .filter(p -> category == null || category.isBlank() || category.equalsIgnoreCase(p.getCategory()))
                .map(ProductResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse get(Long id) {
        return ProductResponse.from(find(id));
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        Product product = new Product();
        apply(product, request);
        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = find(id);
        apply(product, request);
        return ProductResponse.from(product);
    }

    @Transactional
    public ProductResponse updateStock(Long id, StockUpdateRequest request) {
        Product product = find(id);
        product.setStockQuantity(request.stockQuantity());
        return ProductResponse.from(product);
    }

    /**
     * "Deletes" a product by hiding it. The row stays in the database so past orders
     * (order history) and questions that reference it keep working.
     */
    @Transactional
    public void delete(Long id) {
        find(id).setActive(false);
    }

    private Product find(Long id) {
        return productRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ürün bulunamadı: " + id));
    }

    private void apply(Product product, ProductRequest r) {
        product.setName(r.name().trim());
        product.setDescription(r.description());
        product.setPrice(r.price());
        product.setStockQuantity(r.stockQuantity());
        product.setImageUrl(r.imageUrl() == null || r.imageUrl().isBlank() ? null : r.imageUrl().trim());
        product.setCategory(r.category() == null || r.category().isBlank() ? null : r.category().trim());
    }
}
