package uniconnect_backend.booking.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class BookingResponse {

    private UUID id;

    private String listingTitle;

    private UUID buyerId;
    private String buyerName;

    private UUID providerId;
    private String providerName;

    private String status;

    private String paymentReceiptBase64;

    private LocalDateTime createdAt;
}