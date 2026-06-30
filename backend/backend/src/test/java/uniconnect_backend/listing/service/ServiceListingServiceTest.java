package uniconnect_backend.listing.service;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import uniconnect_backend.common.exception.ResourceNotFoundException;
import uniconnect_backend.listing.dto.CreateListingRequest;
import uniconnect_backend.listing.dto.ListingResponse;
import uniconnect_backend.listing.entity.ListingStatus;
import uniconnect_backend.listing.entity.ServiceListing;
import uniconnect_backend.listing.repository.ServiceListingRepository;
import uniconnect_backend.user.entity.Role;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ServiceListingServiceTest {

    @Mock
    private ServiceListingRepository listingRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ServiceListingService listingService;

    private User provider;
    private ServiceListing listing;
    private CreateListingRequest createRequest;

    @BeforeEach
    void setUp() {
        provider = User.builder()
                .id(UUID.randomUUID())
                .fullName("Provider Name")
                .email("provider@example.com")
                .role(Role.SERVICE_PROVIDER)
                .build();

        listing = ServiceListing.builder()
                .id(UUID.randomUUID())
                .provider(provider)
                .title("Tutoring")
                .description("Math help")
                .category("Academics")
                .price(new BigDecimal("25.00"))
                .campus("Main")
                .status(ListingStatus.ACTIVE)
                .createdAt(LocalDateTime.now())
                .build();

        createRequest = new CreateListingRequest();
        createRequest.setTitle("Tutoring");
        createRequest.setDescription("Math help");
        createRequest.setCategory("Academics");
        createRequest.setPrice(new BigDecimal("25.00"));
        createRequest.setCampus("Main");

        
        Authentication authentication = mock(Authentication.class);
        SecurityContext securityContext = mock(SecurityContext.class);
        lenient().when(securityContext.getAuthentication()).thenReturn(authentication);
        SecurityContextHolder.setContext(securityContext);
        lenient().when(authentication.getName()).thenReturn("provider@example.com");
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createListing_Success() {
        when(userRepository.findByEmail("provider@example.com")).thenReturn(Optional.of(provider));
        when(listingRepository.save(any(ServiceListing.class))).thenReturn(listing);

        ListingResponse response = listingService.createListing(createRequest);

        assertNotNull(response);
        assertEquals("Tutoring", response.getTitle());
        assertEquals("Provider Name", response.getProviderName());
        assertEquals("ACTIVE", response.getStatus());
    }

    @Test
    void createListing_UserNotFound_ThrowsException() {
        when(userRepository.findByEmail("provider@example.com")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> listingService.createListing(createRequest));
    }

    @Test
    void getAllListings_Success() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<ServiceListing> page = new PageImpl<>(List.of(listing));

        when(listingRepository.findActiveListings(
                "Academics", "Main", "", BigDecimal.ZERO, new BigDecimal("9999999.99"), pageable)).thenReturn(page);

        Page<ListingResponse> result = listingService.getAllListings("Academics", "Main", "", null, null, pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        assertEquals("Tutoring", result.getContent().get(0).getTitle());
    }
}
