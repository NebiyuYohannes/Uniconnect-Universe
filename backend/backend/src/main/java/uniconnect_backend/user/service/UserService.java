package uniconnect_backend.user.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uniconnect_backend.common.exception.ResourceNotFoundException;
import uniconnect_backend.listing.dto.ListingResponse;
import uniconnect_backend.listing.repository.ServiceListingRepository;
import uniconnect_backend.review.dto.ReviewResponse;
import uniconnect_backend.review.repository.ReviewRepository;
import uniconnect_backend.user.dto.*;
import uniconnect_backend.user.entity.Role;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final ServiceListingRepository serviceListingRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    public void demoteProvider(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getRole() == Role.SERVICE_PROVIDER) {
            user.setRole(Role.CUSTOMER);
            userRepository.save(user);
        }
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getUserProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return UserProfileResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .bio(user.getBio())
                .profileImageBase64(user.getProfileImageBase64())
                .build();
    }

    public UserProfileResponse updateUserProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setFullName(request.getFullName());
        user.setBio(request.getBio());
        user.setProfileImageBase64(request.getProfileImageBase64());

        User saved = userRepository.save(user);
        return UserProfileResponse.builder()
                .id(saved.getId())
                .fullName(saved.getFullName())
                .email(saved.getEmail())
                .role(saved.getRole().name())
                .bio(saved.getBio())
                .profileImageBase64(saved.getProfileImageBase64())
                .build();
    }

    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Incorrect old password");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public ProviderProfileResponse getProviderProfile(UUID providerId) {
        User provider = userRepository.findById(providerId)
                .orElseThrow(() -> new ResourceNotFoundException("Provider not found"));

        
        List<ListingResponse> listings = serviceListingRepository.findAll().stream()
                .filter(l -> l.getProvider().getId().equals(providerId))
                .map(l -> ListingResponse.builder()
                        .id(l.getId())
                        .providerId(l.getProvider().getId())
                        .providerName(l.getProvider().getFullName())
                        .title(l.getTitle())
                        .description(l.getDescription())
                        .category(l.getCategory())
                        .price(l.getPrice())
                        .campus(l.getCampus())
                        .status(l.getStatus().name())
                        .createdAt(l.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        
        List<ReviewResponse> reviews = reviewRepository.findByProviderId(providerId).stream()
                .map(r -> ReviewResponse.builder()
                        .id(r.getId())
                        .reviewerName(r.getReviewer().getFullName())
                        .providerName(r.getProvider().getFullName())
                        .rating(r.getRating())
                        .comment(r.getComment())
                        .createdAt(r.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        
        Double avgRating = reviews.isEmpty() ? 0.0 :
                reviews.stream().mapToInt(ReviewResponse::getRating).average().orElse(0.0);

        return ProviderProfileResponse.builder()
                .id(provider.getId())
                .fullName(provider.getFullName())
                .bio(provider.getBio())
                .profileImageBase64(provider.getProfileImageBase64())
                .averageRating(avgRating)
                .listings(listings)
                .reviews(reviews)
                .build();
    }
}
