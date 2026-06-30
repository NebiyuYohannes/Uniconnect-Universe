package uniconnect_backend.review.service;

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
import uniconnect_backend.booking.entity.Booking;
import uniconnect_backend.booking.repository.BookingRepository;
import uniconnect_backend.common.exception.ResourceNotFoundException;
import uniconnect_backend.review.dto.CreateReviewRequest;
import uniconnect_backend.review.dto.ReviewResponse;
import uniconnect_backend.review.entity.Review;
import uniconnect_backend.review.repository.ReviewRepository;
import uniconnect_backend.user.entity.Role;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReviewServiceTest {

    @Mock
    private ReviewRepository reviewRepository;

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ReviewService reviewService;

    private User reviewer;
    private User provider;
    private Booking booking;
    private Review review;
    private CreateReviewRequest createRequest;
    private UUID bookingId;

    @BeforeEach
    void setUp() {
        bookingId = UUID.randomUUID();

        reviewer = User.builder()
                .id(UUID.randomUUID())
                .fullName("Reviewer Name")
                .email("reviewer@example.com")
                .role(Role.CUSTOMER)
                .build();

        provider = User.builder()
                .id(UUID.randomUUID())
                .fullName("Provider Name")
                .email("provider@example.com")
                .role(Role.SERVICE_PROVIDER)
                .build();

        booking = Booking.builder()
                .id(bookingId)
                .buyer(reviewer)
                .provider(provider)
                .build();

        review = Review.builder()
                .id(UUID.randomUUID())
                .booking(booking)
                .reviewer(reviewer)
                .provider(provider)
                .rating(5)
                .comment("Excellent work!")
                .createdAt(LocalDateTime.now())
                .build();

        createRequest = new CreateReviewRequest();
        createRequest.setBookingId(bookingId);
        createRequest.setRating(5);
        createRequest.setComment("Excellent work!");

        
        Authentication authentication = mock(Authentication.class);
        SecurityContext securityContext = mock(SecurityContext.class);
        when(securityContext.getAuthentication()).thenReturn(authentication);
        SecurityContextHolder.setContext(securityContext);
        lenient().when(authentication.getName()).thenReturn("reviewer@example.com");
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createReview_Success() {
        when(userRepository.findByEmail("reviewer@example.com")).thenReturn(Optional.of(reviewer));
        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));
        when(reviewRepository.save(any(Review.class))).thenReturn(review);

        ReviewResponse response = reviewService.createReview(createRequest);

        assertNotNull(response);
        assertEquals(5, response.getRating());
        assertEquals("Excellent work!", response.getComment());
        assertEquals("Reviewer Name", response.getReviewerName());
        assertEquals("Provider Name", response.getProviderName());
    }

    @Test
    void createReview_UserNotFound_ThrowsException() {
        when(userRepository.findByEmail("reviewer@example.com")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> reviewService.createReview(createRequest));
    }

    @Test
    void createReview_BookingNotFound_ThrowsException() {
        when(userRepository.findByEmail("reviewer@example.com")).thenReturn(Optional.of(reviewer));
        when(bookingRepository.findById(bookingId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> reviewService.createReview(createRequest));
    }
}
