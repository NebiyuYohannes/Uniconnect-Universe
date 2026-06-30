package uniconnect_backend.listing.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import uniconnect_backend.listing.dto.CreateListingRequest;
import uniconnect_backend.listing.dto.ListingResponse;
import uniconnect_backend.listing.service.ServiceListingService;
import uniconnect_backend.security.CustomUserDetailsService;
import uniconnect_backend.security.JwtService;
import uniconnect_backend.security.TokenBlacklist;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ServiceListingController.class)
@Import(uniconnect_backend.security.SecurityConfig.class)
class ServiceListingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ServiceListingService listingService;

    @MockBean
    private TokenBlacklist tokenBlacklist;

    @MockBean
    private JwtService jwtService;

    @MockBean
    private CustomUserDetailsService userDetailsService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser(username = "provider@example.com", roles = "SERVICE_PROVIDER")
    void createListing_Success() throws Exception {
        CreateListingRequest request = new CreateListingRequest();
        request.setTitle("Math Tuition");
        request.setDescription("All grades");
        request.setCategory("Education");
        request.setPrice(new BigDecimal("20.00"));
        request.setCampus("Main");

        ListingResponse response = ListingResponse.builder()
                .id(UUID.randomUUID())
                .title("Math Tuition")
                .providerName("Provider")
                .status("ACTIVE")
                .build();

        when(listingService.createListing(any(CreateListingRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/listings")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Math Tuition"));
    }

    @Test
    @WithMockUser(username = "provider@example.com", roles = "SERVICE_PROVIDER")
    void createListing_InvalidRequest_Returns400() throws Exception {
        CreateListingRequest request = new CreateListingRequest();
        request.setTitle(""); 

        mockMvc.perform(post("/api/listings")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getAllListings_Success() throws Exception {
        ListingResponse response = ListingResponse.builder()
                .id(UUID.randomUUID())
                .title("Math Tuition")
                .build();

        Page<ListingResponse> page = new PageImpl<>(List.of(response));

        when(listingService.getAllListings(eq("Education"), eq("Main"), eq(""), org.mockito.ArgumentMatchers.isNull(), org.mockito.ArgumentMatchers.isNull(), any(Pageable.class))).thenReturn(page);

        mockMvc.perform(get("/api/listings")
                        .param("category", "Education")
                        .param("campus", "Main")
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].title").value("Math Tuition"));
    }
}
