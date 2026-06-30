package uniconnect_backend.listing.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import uniconnect_backend.listing.dto.CreateListingRequest;
import uniconnect_backend.listing.dto.ListingResponse;
import uniconnect_backend.listing.service.ServiceListingService;

@RestController
@RequestMapping("/api/listings")
@RequiredArgsConstructor
public class ServiceListingController {

    private final ServiceListingService service;

    @PostMapping
    @PreAuthorize("hasRole('SERVICE_PROVIDER')")
    public ResponseEntity<ListingResponse> createListing(

            @Valid @RequestBody
            CreateListingRequest request
    ) {

        return ResponseEntity.status(
                org.springframework.http.HttpStatus.CREATED
        ).body(service.createListing(request));
    }

    @GetMapping
    public ResponseEntity<Page<ListingResponse>> getAllListings(

            @RequestParam(defaultValue = "")
            String category,

            @RequestParam(defaultValue = "")
            String campus,

            @RequestParam(defaultValue = "")
            String search,

            @RequestParam(required = false)
            java.math.BigDecimal minPrice,

            @RequestParam(required = false)
            java.math.BigDecimal maxPrice,

            Pageable pageable
    ) {

        return ResponseEntity.ok(
                service.getAllListings(
                        category,
                        campus,
                        search,
                        minPrice,
                        maxPrice,
                        pageable
                )
        );
    }

    @DeleteMapping("/{id}/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteListingAdmin(@PathVariable java.util.UUID id) {
        service.deleteListingAdmin(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/provider")
    @PreAuthorize("hasRole('SERVICE_PROVIDER')")
    public ResponseEntity<java.util.List<ListingResponse>> getProviderListings() {
        String email = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(service.getProviderListings(email));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SERVICE_PROVIDER')")
    public ResponseEntity<ListingResponse> updateListing(
            @PathVariable java.util.UUID id,
            @Valid @RequestBody uniconnect_backend.listing.dto.UpdateListingRequest request
    ) {
        String email = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(service.updateListing(id, request, email));
    }
}