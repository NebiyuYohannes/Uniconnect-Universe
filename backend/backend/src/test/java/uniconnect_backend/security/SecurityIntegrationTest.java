package uniconnect_backend.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import uniconnect_backend.auth.dto.AuthResponse;
import uniconnect_backend.auth.dto.RegisterRequest;
import uniconnect_backend.user.entity.Role;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void publicEndpoints_PermitAll() throws Exception {
        mockMvc.perform(get("/swagger-ui/index.html"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk());
    }

    @Test
    void protectedEndpoints_WithoutToken_ReturnsForbiddenOrUnauthorized() throws Exception {
        
        mockMvc.perform(get("/api/bookings/customer"))
                .andExpect(status().isForbidden());
    }

    @Test
    void protectedEndpoints_WithValidToken_ReturnsSuccessOrNotFound() throws Exception {
        
        String email = "integ_test_" + UUID.randomUUID() + "@example.com";
        User user = User.builder()
                .id(UUID.randomUUID())
                .fullName("Integration Test User")
                .email(email)
                .password("password")
                .role(Role.CUSTOMER)
                .createdAt(java.time.LocalDateTime.now())
                .build();
        userRepository.save(user);

        
        String token = jwtService.generateToken(email, "CUSTOMER");

        
        mockMvc.perform(get("/api/bookings/customer")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }
}
