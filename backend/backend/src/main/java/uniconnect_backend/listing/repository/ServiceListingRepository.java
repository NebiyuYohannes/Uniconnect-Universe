package uniconnect_backend.listing.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import uniconnect_backend.listing.entity.ServiceListing;

import java.util.UUID;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ServiceListingRepository
        extends JpaRepository<ServiceListing, UUID> {

    @Query("SELECT s FROM ServiceListing s WHERE " +
           "s.status = uniconnect_backend.listing.entity.ListingStatus.ACTIVE AND " +
           "(:category = '' OR LOWER(s.category) LIKE LOWER(CONCAT('%', :category, '%'))) AND " +
           "(:campus = '' OR LOWER(s.campus) LIKE LOWER(CONCAT('%', :campus, '%'))) AND " +
           "(:search = '' OR LOWER(s.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(s.description) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(s.price >= :minPrice) AND " +
           "(s.price <= :maxPrice)")
    Page<ServiceListing> findActiveListings(
            @Param("category") String category,
            @Param("campus") String campus,
            @Param("search") String search,
            @Param("minPrice") java.math.BigDecimal minPrice,
            @Param("maxPrice") java.math.BigDecimal maxPrice,
            Pageable pageable
    );

    Page<ServiceListing> findByCategoryContainingIgnoreCaseAndCampusContainingIgnoreCase(
            String category,
            String campus,
            Pageable pageable
    );
}