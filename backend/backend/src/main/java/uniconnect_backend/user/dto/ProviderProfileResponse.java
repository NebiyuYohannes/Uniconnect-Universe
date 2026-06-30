package uniconnect_backend.user.dto;

import lombok.*;
import uniconnect_backend.listing.dto.ListingResponse;
import uniconnect_backend.review.dto.ReviewResponse;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProviderProfileResponse {
    private UUID id;
    private String fullName;
    private String bio;
    private String profileImageBase64;
    private Double averageRating;
    private List<ListingResponse> listings;
    private List<ReviewResponse> reviews;
}
