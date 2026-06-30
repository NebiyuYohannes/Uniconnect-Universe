package uniconnect_backend.user.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import lombok.RequiredArgsConstructor;
import uniconnect_backend.user.service.UserService;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PutMapping("/api/users/{id}/demote")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> demoteProvider(@PathVariable UUID id) {
        userService.demoteProvider(id);
        return ResponseEntity.ok("Provider demoted to customer successfully");
    }

    @GetMapping("/api/users/profile")
    public ResponseEntity<uniconnect_backend.user.dto.UserProfileResponse> getMyProfile() {
        String email = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(userService.getUserProfile(email));
    }

    @PutMapping("/api/users/profile")
    public ResponseEntity<uniconnect_backend.user.dto.UserProfileResponse> updateMyProfile(
            @jakarta.validation.Valid @org.springframework.web.bind.annotation.RequestBody uniconnect_backend.user.dto.UpdateProfileRequest request
    ) {
        String email = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(userService.updateUserProfile(email, request));
    }

    @PostMapping("/api/users/change-password")
    public ResponseEntity<String> changePassword(
            @jakarta.validation.Valid @org.springframework.web.bind.annotation.RequestBody uniconnect_backend.user.dto.ChangePasswordRequest request
    ) {
        String email = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        userService.changePassword(email, request);
        return ResponseEntity.ok("Password changed successfully");
    }

    @GetMapping("/api/users/provider/{id}")
    public ResponseEntity<uniconnect_backend.user.dto.ProviderProfileResponse> getProviderProfile(@PathVariable UUID id) {
        return ResponseEntity.ok(userService.getProviderProfile(id));
    }

    @GetMapping("/api/users/test")
    public String test() {
        return "Protected endpoint accessed";
    }

    @GetMapping("/api/admin/test")
    @PreAuthorize("hasRole('ADMIN')")
    public String adminOnly() {
        return "Admin access granted";
    }

    @GetMapping("/api/provider/test")
    @PreAuthorize("hasRole('SERVICE_PROVIDER')")
    public String providerOnly() {
        return "Provider access granted";
    }

    @GetMapping("/api/customer/test")
    @PreAuthorize("hasRole('CUSTOMER')")
    public String customerOnly() {
        return "Customer access granted";
    }
}