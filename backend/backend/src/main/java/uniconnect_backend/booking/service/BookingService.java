package uniconnect_backend.booking.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uniconnect_backend.booking.dto.BookingResponse;
import uniconnect_backend.booking.dto.CreateBookingRequest;
import uniconnect_backend.booking.entity.Booking;
import uniconnect_backend.booking.entity.BookingStatus;
import uniconnect_backend.booking.repository.BookingRepository;
import uniconnect_backend.common.exception.ResourceNotFoundException;
import uniconnect_backend.listing.entity.ServiceListing;
import uniconnect_backend.listing.repository.ServiceListingRepository;
import uniconnect_backend.notification.service.NotificationService;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class BookingService {

    private final BookingRepository repository;
    private final UserRepository userRepository;
    private final ServiceListingRepository listingRepository;
    private final NotificationService notificationService;

    public BookingResponse createBooking(CreateBookingRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User buyer = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ServiceListing listing = listingRepository.findById(request.getListingId())
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));

        Booking booking = Booking.builder()
                .listing(listing)
                .buyer(buyer)
                .provider(listing.getProvider())
                .paymentReceiptBase64(request.getPaymentReceiptBase64())
                .status(BookingStatus.AWAITING_VERIFICATION)
                .createdAt(LocalDateTime.now())
                .build();

        Booking saved = repository.save(booking);

        notificationService.createNotification(
                listing.getProvider(),
                "New Booking Request",
                "You have a new booking request for: " + listing.getTitle(),
                "BOOKING_CREATED"
        );

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getProviderBookings() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User provider = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return repository.findByProviderId(provider.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getCustomerBookings() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User customer = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return repository.findByBuyerId(customer.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BookingResponse acceptBooking(UUID bookingId) {
        Booking booking = repository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        booking.setStatus(BookingStatus.ACCEPTED);
        Booking updated = repository.save(booking);

        notificationService.createNotification(
                booking.getBuyer(),
                "Booking Accepted",
                "Your booking for " + booking.getListing().getTitle() + " was accepted.",
                "BOOKING_ACCEPTED"
        );

        return mapToResponse(updated);
    }

    public BookingResponse rejectBooking(UUID bookingId) {
        Booking booking = repository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        booking.setStatus(BookingStatus.REJECTED);
        Booking updated = repository.save(booking);

        notificationService.createNotification(
                booking.getBuyer(),
                "Booking Rejected",
                "Your booking for " + booking.getListing().getTitle() + " was rejected.",
                "BOOKING_REJECTED"
        );

        return mapToResponse(updated);
    }

    public BookingResponse cancelBooking(UUID bookingId) {
        Booking booking = repository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        booking.setStatus(BookingStatus.CANCELLED);
        Booking updated = repository.save(booking);

        
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User currentUser = userRepository.findByEmail(email).orElse(null);
        
        if (currentUser != null && currentUser.getId().equals(booking.getBuyer().getId())) {
            notificationService.createNotification(booking.getProvider(), "Booking Cancelled", "Booking for " + booking.getListing().getTitle() + " was cancelled by the buyer.", "BOOKING_CANCELLED");
        } else {
            notificationService.createNotification(booking.getBuyer(), "Booking Cancelled", "Booking for " + booking.getListing().getTitle() + " was cancelled by the provider.", "BOOKING_CANCELLED");
        }

        return mapToResponse(updated);
    }

    public BookingResponse disputeBooking(UUID bookingId) {
        Booking booking = repository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        booking.setStatus(BookingStatus.DISPUTED);
        Booking updated = repository.save(booking);

        notificationService.createNotification(booking.getProvider(), "Booking Disputed", "A dispute was raised for " + booking.getListing().getTitle(), "BOOKING_DISPUTED");
        notificationService.createNotification(booking.getBuyer(), "Booking Disputed", "A dispute was raised for " + booking.getListing().getTitle(), "BOOKING_DISPUTED");

        return mapToResponse(updated);
    }

    public BookingResponse resolveDispute(UUID bookingId, String resolutionStatus) {
        Booking booking = repository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        
        booking.setStatus(BookingStatus.valueOf(resolutionStatus.toUpperCase()));
        Booking updated = repository.save(booking);

        notificationService.createNotification(booking.getProvider(), "Dispute Resolved", "The dispute for " + booking.getListing().getTitle() + " was resolved.", "DISPUTE_RESOLVED");
        notificationService.createNotification(booking.getBuyer(), "Dispute Resolved", "The dispute for " + booking.getListing().getTitle() + " was resolved.", "DISPUTE_RESOLVED");

        return mapToResponse(updated);
    }

    private BookingResponse mapToResponse(Booking booking) {
        return BookingResponse.builder()
                .id(booking.getId())
                .listingTitle(booking.getListing().getTitle())
                .buyerId(booking.getBuyer().getId())
                .buyerName(booking.getBuyer().getFullName())
                .providerId(booking.getProvider().getId())
                .providerName(booking.getProvider().getFullName())
                .status(booking.getStatus().name())
                .paymentReceiptBase64(booking.getPaymentReceiptBase64())
                .createdAt(booking.getCreatedAt())
                .build();
    }
}