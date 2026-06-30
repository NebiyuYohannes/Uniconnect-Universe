package uniconnect_backend.booking.repository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;
import uniconnect_backend.booking.entity.Booking;
import uniconnect_backend.booking.entity.BookingStatus;
import uniconnect_backend.listing.entity.ListingStatus;
import uniconnect_backend.listing.entity.ServiceListing;
import uniconnect_backend.listing.repository.ServiceListingRepository;
import uniconnect_backend.user.entity.Role;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
class BookingRepositoryTest {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ServiceListingRepository listingRepository;

    @Test
    void findByBuyerId_and_findByProviderId_Success() {
        User buyer = User.builder()
                .id(UUID.randomUUID())
                .fullName("Buyer")
                .email("buyer@example.com")
                .password("password")
                .role(Role.CUSTOMER)
                .createdAt(LocalDateTime.now())
                .build();
        buyer = userRepository.save(buyer);

        User provider = User.builder()
                .id(UUID.randomUUID())
                .fullName("Provider")
                .email("provider@example.com")
                .password("password")
                .role(Role.SERVICE_PROVIDER)
                .createdAt(LocalDateTime.now())
                .build();
        provider = userRepository.save(provider);

        ServiceListing listing = ServiceListing.builder()
                .provider(provider)
                .title("Tutoring")
                .description("Help with math")
                .category("Education")
                .price(new BigDecimal("15.00"))
                .campus("Main")
                .status(ListingStatus.ACTIVE)
                .createdAt(LocalDateTime.now())
                .build();
        listing = listingRepository.save(listing);

        Booking booking = Booking.builder()
                .buyer(buyer)
                .provider(provider)
                .listing(listing)
                .status(BookingStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();
        bookingRepository.save(booking);

        List<Booking> buyerBookings = bookingRepository.findByBuyerId(buyer.getId());
        assertEquals(1, buyerBookings.size());
        assertEquals(buyer.getId(), buyerBookings.get(0).getBuyer().getId());

        List<Booking> providerBookings = bookingRepository.findByProviderId(provider.getId());
        assertEquals(1, providerBookings.size());
        assertEquals(provider.getId(), providerBookings.get(0).getProvider().getId());
    }
}
