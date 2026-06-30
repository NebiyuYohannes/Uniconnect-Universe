package uniconnect_backend.admin.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.listing.entity.ServiceListing;
import uniconnect_backend.booking.entity.Booking;

@Data
@Builder
public class AdminDashboardResponse {
    private long totalUsers;
    private long totalListings;
    private long totalBookings;
    private List<UserDTO> users;
    private List<ListingDTO> listings;
    private List<BookingDTO> bookings;

    @Data
    @Builder
    public static class UserDTO {
        private String id;
        private String fullName;
        private String email;
        private String role;
        private String createdAt;
    }

    @Data
    @Builder
    public static class ListingDTO {
        private String id;
        private String title;
        private String providerName;
        private String category;
        private String status;
        private java.math.BigDecimal price;
    }

    @Data
    @Builder
    public static class BookingDTO {
        private String id;
        private String listingTitle;
        private String buyerName;
        private String providerName;
        private String status;
        private String createdAt;
    }
}
