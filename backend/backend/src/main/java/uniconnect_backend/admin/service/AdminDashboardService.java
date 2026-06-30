package uniconnect_backend.admin.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uniconnect_backend.admin.dto.AdminDashboardResponse;
import uniconnect_backend.booking.repository.BookingRepository;
import uniconnect_backend.listing.repository.ServiceListingRepository;
import uniconnect_backend.user.repository.UserRepository;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final ServiceListingRepository listingRepository;
    private final BookingRepository bookingRepository;

    public AdminDashboardResponse getDashboardData() {
        return AdminDashboardResponse.builder()
                .totalUsers(userRepository.count())
                .totalListings(listingRepository.count())
                .totalBookings(bookingRepository.count())
                .users(userRepository.findAll().stream().map(u ->
                        AdminDashboardResponse.UserDTO.builder()
                                .id(u.getId().toString())
                                .fullName(u.getFullName())
                                .email(u.getEmail())
                                .role(u.getRole().name())
                                .createdAt(u.getCreatedAt() != null ? u.getCreatedAt().toString() : "")
                                .build()
                ).collect(Collectors.toList()))
                .listings(listingRepository.findAll().stream().map(l ->
                        AdminDashboardResponse.ListingDTO.builder()
                                .id(l.getId().toString())
                                .title(l.getTitle())
                                .providerName(l.getProvider().getFullName())
                                .category(l.getCategory())
                                .status(l.getStatus().name())
                                .price(l.getPrice())
                                .build()
                ).collect(Collectors.toList()))
                .bookings(bookingRepository.findAll().stream().map(b ->
                        AdminDashboardResponse.BookingDTO.builder()
                                .id(b.getId().toString())
                                .listingTitle(b.getListing().getTitle())
                                .buyerName(b.getBuyer().getFullName())
                                .providerName(b.getProvider().getFullName())
                                .status(b.getStatus().name())
                                .createdAt(b.getCreatedAt() != null ? b.getCreatedAt().toString() : "")
                                .build()
                ).collect(Collectors.toList()))
                .build();
    }
}
