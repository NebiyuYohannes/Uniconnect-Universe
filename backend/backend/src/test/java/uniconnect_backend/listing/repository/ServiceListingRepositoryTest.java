package uniconnect_backend.listing.repository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;
import uniconnect_backend.listing.entity.ListingStatus;
import uniconnect_backend.listing.entity.ServiceListing;
import uniconnect_backend.user.entity.Role;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
class ServiceListingRepositoryTest {

    @Autowired
    private ServiceListingRepository listingRepository;

    @Autowired
    private UserRepository userRepository;

    @Test
    void findByCategoryContainingIgnoreCaseAndCampusContainingIgnoreCase_Success() {
        User provider = User.builder()
                .id(UUID.randomUUID())
                .fullName("Provider")
                .email("provider@example.com")
                .password("password")
                .role(Role.SERVICE_PROVIDER)
                .createdAt(LocalDateTime.now())
                .build();
        provider = userRepository.save(provider);

        ServiceListing listing1 = ServiceListing.builder()
                .provider(provider)
                .title("Tutoring")
                .description("Help with math")
                .category("Education")
                .price(new BigDecimal("15.00"))
                .campus("Main Campus")
                .status(ListingStatus.ACTIVE)
                .createdAt(LocalDateTime.now())
                .build();

        ServiceListing listing2 = ServiceListing.builder()
                .provider(provider)
                .title("Delivery")
                .description("Bring food")
                .category("Services")
                .price(new BigDecimal("5.00"))
                .campus("West Campus")
                .status(ListingStatus.ACTIVE)
                .createdAt(LocalDateTime.now())
                .build();

        listingRepository.save(listing1);
        listingRepository.save(listing2);

        Page<ServiceListing> page = listingRepository
                .findByCategoryContainingIgnoreCaseAndCampusContainingIgnoreCase(
                        "educa", "main", PageRequest.of(0, 10)
                );

        assertEquals(1, page.getTotalElements());
        assertEquals("Tutoring", page.getContent().get(0).getTitle());
    }
}
