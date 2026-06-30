package uniconnect_backend.review.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uniconnect_backend.booking.entity.Booking;
import uniconnect_backend.booking.repository.BookingRepository;
import uniconnect_backend.common.exception.ResourceNotFoundException;
import uniconnect_backend.review.dto.CreateReviewRequest;
import uniconnect_backend.review.dto.ReviewResponse;
import uniconnect_backend.review.entity.Review;
import uniconnect_backend.review.repository.ReviewRepository;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class ReviewService {

    private final ReviewRepository repository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    public ReviewResponse createReview(
            CreateReviewRequest request
    ) {

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        User reviewer = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Booking booking =
                bookingRepository.findById(request.getBookingId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException("Booking not found"));

        Review review = Review.builder()
                .booking(booking)
                .reviewer(reviewer)
                .provider(booking.getProvider())
                .rating(request.getRating())
                .comment(request.getComment())
                .createdAt(LocalDateTime.now())
                .build();

        Review saved = repository.save(review);

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public java.util.List<ReviewResponse> getReviewsByProviderId(java.util.UUID providerId) {
        return repository.findByProviderId(providerId)
                .stream()
                .map(this::mapToResponse)
                .collect(java.util.stream.Collectors.toList());
    }

    private ReviewResponse mapToResponse(
            Review review
    ) {

        return ReviewResponse.builder()
                .id(review.getId())
                .reviewerName(review.getReviewer().getFullName())
                .providerName(review.getProvider().getFullName())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}