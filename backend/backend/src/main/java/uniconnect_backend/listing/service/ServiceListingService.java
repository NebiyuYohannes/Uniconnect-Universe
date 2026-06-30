package uniconnect_backend.listing.service;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uniconnect_backend.common.exception.ResourceNotFoundException;
import uniconnect_backend.listing.dto.CreateListingRequest;
import uniconnect_backend.listing.dto.UpdateListingRequest;
import uniconnect_backend.listing.dto.ListingResponse;
import uniconnect_backend.listing.entity.ListingStatus;
import uniconnect_backend.listing.entity.ServiceListing;
import uniconnect_backend.listing.repository.ServiceListingRepository;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class ServiceListingService {

    private final ServiceListingRepository repository;
    private final UserRepository userRepository;

    @CacheEvict(value = "listings", allEntries = true)
    public ListingResponse createListing(
            CreateListingRequest request
    ) {

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        User provider = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        ServiceListing listing = ServiceListing.builder()
                .provider(provider)
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .price(request.getPrice())
                .campus(request.getCampus())
                .status(ListingStatus.ACTIVE)
                .createdAt(LocalDateTime.now())
                .build();

        ServiceListing saved = repository.save(listing);

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "listings")
    public Page<ListingResponse> getAllListings(
            String category,
            String campus,
            String search,
            java.math.BigDecimal minPrice,
            java.math.BigDecimal maxPrice,
            Pageable pageable
    ) {
        if (minPrice == null) minPrice = java.math.BigDecimal.ZERO;
        if (maxPrice == null) maxPrice = new java.math.BigDecimal("9999999.99");
        if (category == null) category = "";
        if (campus == null) campus = "";
        if (search == null) search = "";

        Page<ServiceListing> listings =
                repository
                        .findActiveListings(
                                category,
                                campus,
                                search,
                                minPrice,
                                maxPrice,
                                pageable
                        );

        return listings.map(this::mapToResponse);
    }

    @CacheEvict(value = "listings", allEntries = true)
    public void deleteListingAdmin(java.util.UUID id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Listing not found");
        }
        repository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public java.util.List<ListingResponse> getProviderListings(String email) {
        User provider = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return repository.findAll().stream()
                .filter(l -> l.getProvider().getId().equals(provider.getId()))
                .map(this::mapToResponse)
                .collect(java.util.stream.Collectors.toList());
    }

    @CacheEvict(value = "listings", allEntries = true)
    public ListingResponse updateListing(java.util.UUID id, UpdateListingRequest request, String email) {
        User provider = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ServiceListing listing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));

        if (!listing.getProvider().getId().equals(provider.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Not your listing");
        }

        listing.setTitle(request.getTitle());
        listing.setDescription(request.getDescription());
        listing.setCategory(request.getCategory());
        listing.setPrice(request.getPrice());
        listing.setCampus(request.getCampus());
        listing.setStatus(ListingStatus.valueOf(request.getStatus().toUpperCase()));

        ServiceListing saved = repository.save(listing);
        return mapToResponse(saved);
    }

    private ListingResponse mapToResponse(
            ServiceListing listing
    ) {

        return ListingResponse.builder()
                .id(listing.getId())
                .providerId(listing.getProvider().getId())
                .providerName(listing.getProvider().getFullName())
                .title(listing.getTitle())
                .description(listing.getDescription())
                .category(listing.getCategory())
                .price(listing.getPrice())
                .campus(listing.getCampus())
                .status(listing.getStatus().name())
                .createdAt(listing.getCreatedAt())
                .build();
    }
}