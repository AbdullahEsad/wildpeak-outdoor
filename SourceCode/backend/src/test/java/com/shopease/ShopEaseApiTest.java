package com.shopease;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** End-to-end test of the whole flow through the real security filter chain. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ShopEaseApiTest {

    @Autowired
    MockMvc mvc;
    @Autowired
    ObjectMapper json;

    private String login(String email, String password) throws Exception {
        MvcResult r = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk()).andReturn();
        return json.readTree(r.getResponse().getContentAsString()).get("token").asText();
    }

    private String bearer(String token) {
        return "Bearer " + token;
    }

    @Test
    void fullShoppingFlow() throws Exception {
        String admin = login("admin@shopease.com", "Admin123!");

        // 1. admin adds a product with stock 5
        MvcResult created = mvc.perform(post("/api/products").header("Authorization", bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Test Gadget\",\"description\":\"d\",\"price\":10.50,\"stockQuantity\":5,\"category\":\"Test\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.stockQuantity").value(5)).andReturn();
        long productId = json.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // 2. new customer registers
        MvcResult reg = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Ali Veli\",\"email\":\"ali@test.com\",\"password\":\"secret1\"}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.role").value("USER")).andReturn();
        String user = json.readTree(reg.getResponse().getContentAsString()).get("token").asText();

        // 3. customer cannot use admin features
        mvc.perform(post("/api/products").header("Authorization", bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"x\",\"price\":1,\"stockQuantity\":1}"))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/admin/questions").header("Authorization", bearer(user)))
                .andExpect(status().isForbidden());
        // and anonymous users get 401 on protected endpoints
        mvc.perform(get("/api/orders/my")).andExpect(status().isUnauthorized());

        // 4. customer buys 2 -> stock drops to 3
        mvc.perform(post("/api/orders").header("Authorization", bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":" + productId + ",\"quantity\":2}],\"shippingAddress\":\"Atatürk Mah. Çam Sok. No:5 Daire:3\",\"shippingCity\":\"Ankara\",\"phoneNumber\":\"05321234567\",\"paymentMethod\":\"CARD\",\"installments\":3}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalAmount").value(21.00))
                .andExpect(jsonPath("$.createdAt").exists())
                .andExpect(jsonPath("$.paymentMethod").value("CARD"))
                .andExpect(jsonPath("$.installments").value(3))
                .andExpect(jsonPath("$.shippingCity").value("Ankara"));
        mvc.perform(get("/api/products/" + productId)).andExpect(jsonPath("$.stockQuantity").value(3));

        // 4b. adres eksikse ya da geçersiz taksit sayısı (4) seçilmişse sipariş reddedilir, stok değişmez
        mvc.perform(post("/api/orders").header("Authorization", bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":" + productId + ",\"quantity\":1}],\"paymentMethod\":\"CARD\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/orders").header("Authorization", bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":" + productId + ",\"quantity\":1}],\"shippingAddress\":\"Atatürk Mah. Çam Sok. No:5\",\"shippingCity\":\"Ankara\",\"phoneNumber\":\"05321234567\",\"paymentMethod\":\"CARD\",\"installments\":4}"))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/products/" + productId)).andExpect(jsonPath("$.stockQuantity").value(3));

        // 5. buying more than the stock fails and changes nothing
        mvc.perform(post("/api/orders").header("Authorization", bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":" + productId + ",\"quantity\":4}],\"shippingAddress\":\"Atatürk Mah. Çam Sok. No:5 Daire:3\",\"shippingCity\":\"Ankara\",\"phoneNumber\":\"05321234567\",\"paymentMethod\":\"CARD\",\"installments\":3}"))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/products/" + productId)).andExpect(jsonPath("$.stockQuantity").value(3));

        // 6. transaction history shows the purchase
        mvc.perform(get("/api/orders/my").header("Authorization", bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].items[0].productName").value("Test Gadget"))
                .andExpect(jsonPath("$[0].items[0].quantity").value(2));

        // 7. customer asks a question, it is public but unanswered
        MvcResult q = mvc.perform(post("/api/products/" + productId + "/questions")
                        .header("Authorization", bearer(user)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"questionText\":\"Does it come with a warranty?\"}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.answered").value(false)).andReturn();
        long questionId = json.readTree(q.getResponse().getContentAsString()).get("id").asLong();
        mvc.perform(post("/api/products/" + productId + "/questions").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"questionText\":\"anonymous?\"}"))
                .andExpect(status().isUnauthorized());

        // 8. admin sees it in the inbox and answers
        mvc.perform(get("/api/admin/questions?unansweredOnly=true").header("Authorization", bearer(admin)))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].questionText").value("Does it come with a warranty?"));
        mvc.perform(put("/api/admin/questions/" + questionId + "/answer").header("Authorization", bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"answerText\":\"Yes, 2 years.\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.answered").value(true));

        // 9. customer sees the answer on the product page
        MvcResult list = mvc.perform(get("/api/products/" + productId + "/questions")).andExpect(status().isOk()).andReturn();
        JsonNode first = json.readTree(list.getResponse().getContentAsString()).get(0);
        assertThat(first.get("answerText").asText()).isEqualTo("Yes, 2 years.");

        // 10. admin changes the stock
        mvc.perform(patch("/api/products/" + productId + "/stock").header("Authorization", bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"stockQuantity\":50}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.stockQuantity").value(50));

        // 11. a customer cannot delete a product, the admin can
        mvc.perform(delete("/api/products/" + productId).header("Authorization", bearer(user)))
                .andExpect(status().isForbidden());
        mvc.perform(delete("/api/products/" + productId).header("Authorization", bearer(admin)))
                .andExpect(status().isNoContent());

        // 12. the product is gone from the shop ...
        mvc.perform(get("/api/products/" + productId)).andExpect(status().isNotFound());
        mvc.perform(get("/api/products")).andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + productId + ")]").isEmpty());
        mvc.perform(post("/api/orders").header("Authorization", bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":" + productId + ",\"quantity\":1}],\"shippingAddress\":\"Atatürk Mah. Çam Sok. No:5 Daire:3\",\"shippingCity\":\"Ankara\",\"phoneNumber\":\"05321234567\",\"paymentMethod\":\"CARD\",\"installments\":3}"))
                .andExpect(status().isBadRequest());

        // 13. ... but the customer's old order still shows it
        mvc.perform(get("/api/orders/my").header("Authorization", bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].items[0].productName").value("Test Gadget"));
    }

    @Test
    void validationAndAuthErrorsAreClean() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"\",\"email\":\"bad\",\"password\":\"1\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors").exists());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@shopease.com\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.message").value("E-posta veya şifre hatalı"));
        mvc.perform(get("/api/products/999999")).andExpect(status().isNotFound());
    }
}
