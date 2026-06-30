package uniconnect_backend.provider.service;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import uniconnect_backend.common.exception.ResourceNotFoundException;
import uniconnect_backend.provider.dto.ProviderApplicationRequest;
import uniconnect_backend.provider.dto.ProviderApplicationResponse;
import uniconnect_backend.provider.entity.ApplicationStatus;
import uniconnect_backend.provider.entity.ProviderApplication;
import uniconnect_backend.provider.repository.ProviderApplicationRepository;
import uniconnect_backend.user.entity.Role;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProviderApplicationServiceTest {

    @Mock
    private ProviderApplicationRepository applicationRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ProviderApplicationService applicationService;

    private User user;
    private ProviderApplication application;
    private ProviderApplicationRequest applyRequest;
    private UUID applicationId;

    @BeforeEach
    void setUp() {
        applicationId = UUID.randomUUID();

        user = User.builder()
                .id(UUID.randomUUID())
                .fullName("Applicant Name")
                .email("applicant@example.com")
                .role(Role.CUSTOMER)
                .build();

        application = ProviderApplication.builder()
                .id(applicationId)
                .user(user)
                .skills("Java, Spring Boot")
                .portfolioLinks("http://portfolio.com")
                .status(ApplicationStatus.PENDING)
                .submittedAt(LocalDateTime.now())
                .build();

        applyRequest = new ProviderApplicationRequest();
        applyRequest.setSkills("Java, Spring Boot");
        applyRequest.setPortfolioLinks("http://portfolio.com");

        
        Authentication authentication = mock(Authentication.class);
        SecurityContext securityContext = mock(SecurityContext.class);
        lenient().when(securityContext.getAuthentication()).thenReturn(authentication);
        SecurityContextHolder.setContext(securityContext);
        lenient().when(authentication.getName()).thenReturn("applicant@example.com");
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void apply_Success() {
        when(userRepository.findByEmail("applicant@example.com")).thenReturn(Optional.of(user));
        when(applicationRepository.save(any(ProviderApplication.class))).thenReturn(application);

        ProviderApplicationResponse response = applicationService.apply(applyRequest);

        assertNotNull(response);
        assertEquals("PENDING", response.getStatus());
        assertEquals("Applicant Name", response.getFullName());
    }

    @Test
    void apply_UserNotFound_ThrowsException() {
        when(userRepository.findByEmail("applicant@example.com")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> applicationService.apply(applyRequest));
    }

    @Test
    void getAllApplications_Success() {
        when(applicationRepository.findAll()).thenReturn(List.of(application));

        List<ProviderApplicationResponse> result = applicationService.getAllApplications();

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Applicant Name", result.get(0).getFullName());
    }

    @Test
    void approveApplication_Success() {
        when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));
        when(applicationRepository.save(any(ProviderApplication.class))).thenReturn(application);

        ProviderApplicationResponse response = applicationService.approveApplication(applicationId);

        assertNotNull(response);
        assertEquals("APPROVED", response.getStatus());
        assertEquals(Role.SERVICE_PROVIDER, user.getRole());
        verify(userRepository, times(1)).save(user);
    }

    @Test
    void rejectApplication_Success() {
        when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));
        when(applicationRepository.save(any(ProviderApplication.class))).thenReturn(application);

        ProviderApplicationResponse response = applicationService.rejectApplication(applicationId);

        assertNotNull(response);
        assertEquals("REJECTED", response.getStatus());
    }
}
