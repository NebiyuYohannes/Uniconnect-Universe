package uniconnect_backend.booking.service;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import uniconnect_backend.booking.dto.BookingResponse;
import uniconnect_backend.booking.dto.CreateBookingRequest;
import uniconnect_backend.booking.entity.Booking;
import uniconnect_backend.booking.entity.BookingStatus;
import uniconnect_backend.booking.repository.BookingRepository;
import uniconnect_backend.common.exception.ResourceNotFoundException;
import uniconnect_backend.listing.entity.ServiceListing;
import uniconnect_backend.listing.repository.ServiceListingRepository;
import uniconnect_backend.notification.service.NotificationService;
import uniconnect_backend.user.entity.Role;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ServiceListingRepository listingRepository;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private BookingService bookingService;

    private User buyer;
    private User provider;
    private ServiceListing listing;
    private Booking booking;
    private UUID listingId;
    private UUID bookingId;

    @BeforeEach
    void setUp() {
        listingId = UUID.randomUUID();
        bookingId = UUID.randomUUID();

        buyer = User.builder()
                .id(UUID.randomUUID())
                .fullName("Buyer Name")
                .email("buyer@example.com")
                .role(Role.CUSTOMER)
                .build();

        provider = User.builder()
                .id(UUID.randomUUID())
                .fullName("Provider Name")
                .email("provider@example.com")
                .role(Role.SERVICE_PROVIDER)
                .build();

        listing = ServiceListing.builder()
                .id(listingId)
                .title("Tutor Service")
                .provider(provider)
                .build();

        booking = Booking.builder()
                .id(bookingId)
                .buyer(buyer)
                .provider(provider)
                .listing(listing)
                .status(BookingStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();

        
        Authentication authentication = mock(Authentication.class);
        SecurityContext securityContext = mock(SecurityContext.class);
        lenient().when(securityContext.getAuthentication()).thenReturn(authentication);
        SecurityContextHolder.setContext(securityContext);
        lenient().when(authentication.getName()).thenReturn("buyer@example.com");
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createBooking_Success() {
        CreateBookingRequest request = new CreateBookingRequest();
        request.setListingId(listingId);

        when(userRepository.findByEmail("buyer@example.com")).thenReturn(Optional.of(buyer));
        when(listingRepository.findById(listingId)).thenReturn(Optional.of(listing));
        when(bookingRepository.save(any(Booking.class))).thenReturn(booking);

        BookingResponse response = bookingService.createBooking(request);

        assertNotNull(response);
        assertEquals(bookingId, response.getId());
        assertEquals("Tutor Service", response.getListingTitle());
        assertEquals("Buyer Name", response.getBuyerName());
        assertEquals("Provider Name", response.getProviderName());
        assertEquals("PENDING", response.getStatus());
    }

    @Test
    void createBooking_UserNotFound_ThrowsException() {
        CreateBookingRequest request = new CreateBookingRequest();
        request.setListingId(listingId);

        when(userRepository.findByEmail("buyer@example.com")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> bookingService.createBooking(request));
    }

    @Test
    void createBooking_ListingNotFound_ThrowsException() {
        CreateBookingRequest request = new CreateBookingRequest();
        request.setListingId(listingId);

        when(userRepository.findByEmail("buyer@example.com")).thenReturn(Optional.of(buyer));
        when(listingRepository.findById(listingId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> bookingService.createBooking(request));
    }

    @Test
    void getProviderBookings_Success() {
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        when(authentication.getName()).thenReturn("provider@example.com");

        when(userRepository.findByEmail("provider@example.com")).thenReturn(Optional.of(provider));
        when(bookingRepository.findByProviderId(provider.getId())).thenReturn(List.of(booking));

        List<BookingResponse> responses = bookingService.getProviderBookings();

        assertNotNull(responses);
        assertEquals(1, responses.size());
        assertEquals("Tutor Service", responses.get(0).getListingTitle());
    }

    @Test
    void getCustomerBookings_Success() {
        when(userRepository.findByEmail("buyer@example.com")).thenReturn(Optional.of(buyer));
        when(bookingRepository.findByBuyerId(buyer.getId())).thenReturn(List.of(booking));

        List<BookingResponse> responses = bookingService.getCustomerBookings();

        assertNotNull(responses);
        assertEquals(1, responses.size());
        assertEquals("Tutor Service", responses.get(0).getListingTitle());
    }

    @Test
    void acceptBooking_Success() {
        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(Booking.class))).thenReturn(booking);

        BookingResponse response = bookingService.acceptBooking(bookingId);

        assertNotNull(response);
        assertEquals("ACCEPTED", response.getStatus());
    }

    @Test
    void rejectBooking_Success() {
        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(Booking.class))).thenReturn(booking);

        BookingResponse response = bookingService.rejectBooking(bookingId);

        assertNotNull(response);
        assertEquals("REJECTED", response.getStatus());
    }
}
