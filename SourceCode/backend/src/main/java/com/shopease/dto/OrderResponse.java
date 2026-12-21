package com.shopease.dto;

import com.shopease.entity.Order;
import com.shopease.entity.OrderItem;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        LocalDateTime createdAt,
        BigDecimal totalAmount,
        String status,
        String shippingAddress,
        String shippingCity,
        String phoneNumber,
        String paymentMethod,
        Integer installments,
        List<Item> items
) {
    public record Item(Long productId, String productName, int quantity, BigDecimal unitPrice, BigDecimal lineTotal) {
        public static Item from(OrderItem i) {
            return new Item(i.getProduct().getId(), i.getProductName(), i.getQuantity(), i.getUnitPrice(),
                    i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())));
        }
    }

    public static OrderResponse from(Order o) {
        return new OrderResponse(o.getId(), o.getCreatedAt(), o.getTotalAmount(), o.getStatus(),
                o.getShippingAddress(), o.getShippingCity(), o.getPhoneNumber(), o.getPaymentMethod(),
                o.getInstallments(), o.getItems().stream().map(Item::from).toList());
    }
}
