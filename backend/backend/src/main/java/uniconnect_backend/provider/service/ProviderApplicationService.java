package uniconnect_backend.provider.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uniconnect_backend.common.exception.ResourceNotFoundException;
import uniconnect_backend.provider.dto.ProviderApplicationRequest;
import uniconnect_backend.provider.dto.ProviderApplicationResponse;
import uniconnect_backend.provider.entity.ApplicationStatus;
import uniconnect_backend.provider.entity.ProviderApplication;
import uniconnect_backend.provider.repository.ProviderApplicationRepository;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ProviderApplicationService {

    private final ProviderApplicationRepository repository;
    private final UserRepository userRepository;

    public ProviderApplicationResponse apply(
            ProviderApplicationRequest request
    ){

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        ProviderApplication application =
                ProviderApplication.builder()
                        .user(user)
                        .skills(request.getSkills())
                        .portfolioLinks(request.getPortfolioLinks())
                        .idCardBase64(request.getIdCardBase64())
                        .photoBase64(request.getPhotoBase64())
                        .status(ApplicationStatus.PENDING)
                        .submittedAt(LocalDateTime.now())
                        .build();

        ProviderApplication saved = repository.save(application);

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ProviderApplicationResponse> getAllApplications() {

        return repository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ProviderApplicationResponse approveApplication(UUID applicationId) {

        ProviderApplication application =
                repository.findById(applicationId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException("Application not found"));

        application.setStatus(ApplicationStatus.APPROVED);

        User user = application.getUser();

        user.setRole(
                uniconnect_backend.user.entity.Role.SERVICE_PROVIDER
        );

        userRepository.save(user);

        ProviderApplication updated = repository.save(application);

        return mapToResponse(updated);
    }

    public ProviderApplicationResponse rejectApplication(UUID applicationId) {

        ProviderApplication application =
                repository.findById(applicationId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException("Application not found"));

        application.setStatus(ApplicationStatus.REJECTED);

        ProviderApplication updated = repository.save(application);

        return mapToResponse(updated);
    }

    private ProviderApplicationResponse mapToResponse(ProviderApplication app) {
        return ProviderApplicationResponse.builder()
                .id(app.getId())
                .fullName(app.getUser().getFullName())
                .skills(app.getSkills())
                .portfolioLinks(app.getPortfolioLinks())
                .idCardBase64(app.getIdCardBase64())
                .photoBase64(app.getPhotoBase64())
                .status(app.getStatus().name())
                .submittedAt(app.getSubmittedAt())
                .build();
    }
}