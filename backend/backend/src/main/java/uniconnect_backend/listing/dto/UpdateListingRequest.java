package uniconnect_backend.listing.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class UpdateListingRequest {
    @NotBlank
    private String title;

    @NotBlank
    private String description;

    @NotBlank
    private String category;

    @Positive
    private BigDecimal price;

    @NotBlank
    private String campus;

    @NotBlank
    private String status;
}
