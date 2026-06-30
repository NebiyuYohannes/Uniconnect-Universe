package uniconnect_backend.booking.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import uniconnect_backend.booking.dto.BookingResponse;
import uniconnect_backend.booking.dto.CreateBookingRequest;
import uniconnect_backend.booking.service.BookingService;
import uniconnect_backend.security.CustomUserDetailsService;
import uniconnect_backend.security.JwtService;
import uniconnect_backend.security.TokenBlacklist;

import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(BookingController.class)
@Import(uniconnect_backend.security.SecurityConfig.class)
class BookingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private BookingService bookingService;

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
    void createBooking_Success() throws Exception {
        CreateBookingRequest request = new CreateBookingRequest();
        request.setListingId(UUID.randomUUID());
        request.setPaymentReceiptBase64("dGVzdA==");

        BookingResponse response = BookingResponse.builder()
                .id(UUID.randomUUID())
                .listingTitle("Math Tutoring")
                .buyerName("Customer")
                .status("PENDING")
                .build();

        when(bookingService.createBooking(any(CreateBookingRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/bookings")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.listingTitle").value("Math Tutoring"))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    @WithMockUser(username = "customer@example.com", roles = "CUSTOMER")
    void getCustomerBookings_Success() throws Exception {
        BookingResponse response = BookingResponse.builder()
                .id(UUID.randomUUID())
                .listingTitle("Math Tutoring")
                .buyerName("Customer")
                .status("PENDING")
                .build();

        when(bookingService.getCustomerBookings()).thenReturn(List.of(response));

        mockMvc.perform(get("/api/bookings/customer"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].listingTitle").value("Math Tutoring"));
    }

    @Test
    @WithMockUser(username = "provider@example.com", roles = "SERVICE_PROVIDER")
    void getProviderBookings_Success() throws Exception {
        BookingResponse response = BookingResponse.builder()
                .id(UUID.randomUUID())
                .listingTitle("Math Tutoring")
                .providerName("Provider")
                .status("PENDING")
                .build();

        when(bookingService.getProviderBookings()).thenReturn(List.of(response));

        mockMvc.perform(get("/api/bookings/provider"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].listingTitle").value("Math Tutoring"));
    }

    @Test
    @WithMockUser(username = "provider@example.com", roles = "SERVICE_PROVIDER")
    void acceptBooking_Success() throws Exception {
        UUID bookingId = UUID.randomUUID();
        BookingResponse response = BookingResponse.builder()
                .id(bookingId)
                .status("ACCEPTED")
                .build();

        when(bookingService.acceptBooking(bookingId)).thenReturn(response);

        mockMvc.perform(patch("/api/bookings/" + bookingId + "/accept").with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACCEPTED"));
    }

    @Test
    @WithMockUser(username = "provider@example.com", roles = "SERVICE_PROVIDER")
    void rejectBooking_Success() throws Exception {
        UUID bookingId = UUID.randomUUID();
        BookingResponse response = BookingResponse.builder()
                .id(bookingId)
                .status("REJECTED")
                .build();

        when(bookingService.rejectBooking(bookingId)).thenReturn(response);

        mockMvc.perform(patch("/api/bookings/" + bookingId + "/reject").with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJECTED"));
    }

    @Test
    @WithMockUser(username = "customer@example.com", roles = "CUSTOMER")
    void acceptBooking_ForbiddenForCustomer() throws Exception {
        UUID bookingId = UUID.randomUUID();
        mockMvc.perform(patch("/api/bookings/" + bookingId + "/accept").with(csrf()))
                .andExpect(status().isForbidden());
    }
}
