package com.shopease.service;

import com.shopease.dto.CheckoutRequest;
import com.shopease.dto.OrderResponse;
import com.shopease.entity.Order;
import com.shopease.entity.OrderItem;
import com.shopease.entity.Product;
import com.shopease.entity.User;
import com.shopease.exception.BadRequestException;
import com.shopease.exception.ResourceNotFoundException;
import com.shopease.repository.OrderRepository;
import com.shopease.repository.ProductRepository;
import com.shopease.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
public class OrderService {

    private static final java.util.Set<Integer> ALLOWED_INSTALLMENTS = java.util.Set.of(1, 2, 3, 6, 9);

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository,
                        UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    /**
     * Places an order. Everything happens in ONE transaction: if any product is out of stock,
     * nothing is saved and no stock is reduced.
     */
    @Transactional
    public OrderResponse checkout(String email, CheckoutRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı"));

        // Merge duplicate lines of the same product and sort by id (always lock rows in the same order).
        Map<Long, Integer> quantities = new TreeMap<>();
        for (CheckoutRequest.CartItem item : request.items()) {
            quantities.merge(item.productId(), item.quantity(), Integer::sum);
        }

        // Ödeme kuralları: kapıda ödemede taksit olmaz; kartta 1, 2, 3, 6 veya 9 taksit.
        int installments = request.installments() == null ? 1 : request.installments();
        if ("CASH_ON_DELIVERY".equals(request.paymentMethod())) {
            installments = 1;
        } else if (!ALLOWED_INSTALLMENTS.contains(installments)) {
            throw new BadRequestException("Taksit sayısı 1, 2, 3, 6 ya da 9 olabilir");
        }

        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(request.shippingAddress().trim());
        order.setShippingCity(request.shippingCity().trim());
        order.setPhoneNumber(request.phoneNumber());
        order.setPaymentMethod(request.paymentMethod());
        order.setInstallments(installments);
        order.setCreatedAt(LocalDateTime.now());
        order.setStatus("COMPLETED");

        BigDecimal total = BigDecimal.ZERO;
        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            Product product = productRepository.findByIdForUpdate(entry.getKey())
                    .orElseThrow(() -> new BadRequestException(
                            "Sepetindeki bir ürün artık satışta değil. Lütfen sepetinden çıkarıp tekrar dene."));
            int qty = entry.getValue();
            if (product.getStockQuantity() < qty) {
                throw new BadRequestException("\"" + product.getName() + "\" için yeterli stok yok (mevcut: " + product.getStockQuantity() + ")");
            }
            product.setStockQuantity(product.getStockQuantity() - qty);

            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setQuantity(qty);
            item.setUnitPrice(product.getPrice());
            order.addItem(item);

            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(qty)));
        }
        order.setTotalAmount(total);
        return OrderResponse.from(orderRepository.save(order));
    }

    /** Transaction history of the logged-in user, newest first. */
    @Transactional(readOnly = true)
    public List<OrderResponse> myOrders(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı"));
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(OrderResponse::from).toList();
    }
}
