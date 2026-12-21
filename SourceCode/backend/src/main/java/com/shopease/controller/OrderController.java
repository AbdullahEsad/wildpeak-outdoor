package com.shopease.controller;

import com.shopease.dto.CheckoutRequest;
import com.shopease.dto.OrderResponse;
import com.shopease.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse checkout(Authentication auth, @Valid @RequestBody CheckoutRequest request) {
        return orderService.checkout(auth.getName(), request);
    }

    /** Transaction history page. */
    @GetMapping("/my")
    public List<OrderResponse> myOrders(Authentication auth) {
        return orderService.myOrders(auth.getName());
    }
}
