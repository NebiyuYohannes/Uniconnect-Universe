package uniconnect_backend.provider.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import uniconnect_backend.provider.dto.ProviderApplicationRequest;
import uniconnect_backend.provider.dto.ProviderApplicationResponse;
import uniconnect_backend.provider.service.ProviderApplicationService;
import uniconnect_backend.security.CustomUserDetailsService;
import uniconnect_backend.security.JwtService;
import uniconnect_backend.security.TokenBlacklist;

import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ProviderApplicationController.class)
@Import(uniconnect_backend.security.SecurityConfig.class)
class ProviderApplicationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ProviderApplicationService applicationService;

    @MockBean
    private TokenBlacklist tokenBlacklist;

    @MockBean
    private JwtService jwtService;

    @MockBean
    private CustomUserDetailsService userDetailsService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser(username = "customer@example.com", roles = "CUSTOMER")
    void apply_Success() throws Exception {
        ProviderApplicationRequest request = new ProviderApplicationRequest();
        request.setSkills("Teaching");
        request.setPortfolioLinks("http://links.com");
        request.setIdCardBase64("dGVzdA==");
        request.setPhotoBase64("dGVzdA==");

        ProviderApplicationResponse response = ProviderApplicationResponse.builder()
                .id(UUID.randomUUID())
                .fullName("Customer")
                .status("PENDING")
                .build();

        when(applicationService.apply(any(ProviderApplicationRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/provider-applications")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    @WithMockUser(username = "admin@example.com", roles = "ADMIN")
    void getAllApplications_Success() throws Exception {
        ProviderApplicationResponse response = ProviderApplicationResponse.builder()
                .id(UUID.randomUUID())
                .fullName("Customer")
                .status("PENDING")
                .build();

        when(applicationService.getAllApplications()).thenReturn(List.of(response));

        mockMvc.perform(get("/api/provider-applications"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].fullName").value("Customer"));
    }

    @Test
    @WithMockUser(username = "admin@example.com", roles = "ADMIN")
    void approveApplication_Success() throws Exception {
        UUID appId = UUID.randomUUID();
        ProviderApplicationResponse response = ProviderApplicationResponse.builder()
                .id(appId)
                .status("APPROVED")
                .build();

        when(applicationService.approveApplication(appId)).thenReturn(response);

        mockMvc.perform(patch("/api/provider-applications/" + appId + "/approve").with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));
    }

    @Test
    @WithMockUser(username = "admin@example.com", roles = "ADMIN")
    void rejectApplication_Success() throws Exception {
        UUID appId = UUID.randomUUID();
        ProviderApplicationResponse response = ProviderApplicationResponse.builder()
                .id(appId)
                .status("REJECTED")
                .build();

        when(applicationService.rejectApplication(appId)).thenReturn(response);

        mockMvc.perform(patch("/api/provider-applications/" + appId + "/reject").with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJECTED"));
    }
}
