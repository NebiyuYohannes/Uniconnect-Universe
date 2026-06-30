package uniconnect_backend.news.service;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import uniconnect_backend.common.exception.ResourceNotFoundException;
import uniconnect_backend.news.dto.CreateNewsRequest;
import uniconnect_backend.news.dto.NewsResponse;
import uniconnect_backend.news.entity.NewsArticle;
import uniconnect_backend.news.repository.NewsRepository;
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
class NewsServiceTest {

    @Mock
    private NewsRepository newsRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private NewsService newsService;

    private User admin;
    private NewsArticle news;
    private CreateNewsRequest createRequest;

    @BeforeEach
    void setUp() {
        admin = User.builder()
                .id(UUID.randomUUID())
                .fullName("Admin Name")
                .email("admin@example.com")
                .role(Role.ADMIN)
                .build();

        news = NewsArticle.builder()
                .id(UUID.randomUUID())
                .admin(admin)
                .title("New Semester Starts")
                .content("Welcome back students!")
                .category("General")
                .createdAt(LocalDateTime.now())
                .build();

        createRequest = new CreateNewsRequest();
        createRequest.setTitle("New Semester Starts");
        createRequest.setContent("Welcome back students!");
        createRequest.setCategory("General");

        
        Authentication authentication = mock(Authentication.class);
        SecurityContext securityContext = mock(SecurityContext.class);
        lenient().when(securityContext.getAuthentication()).thenReturn(authentication);
        SecurityContextHolder.setContext(securityContext);
        lenient().when(authentication.getName()).thenReturn("admin@example.com");
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createNews_Success() {
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(admin));
        when(newsRepository.save(any(NewsArticle.class))).thenReturn(news);

        NewsResponse response = newsService.createNews(createRequest);

        assertNotNull(response);
        assertEquals("New Semester Starts", response.getTitle());
        assertEquals("Admin Name", response.getAdminName());
    }

    @Test
    void createNews_UserNotFound_ThrowsException() {
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> newsService.createNews(createRequest));
    }

    @Test
    void getAllNews_Success() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<NewsArticle> page = new PageImpl<>(List.of(news));

        when(newsRepository.findAll(pageable)).thenReturn(page);

        Page<NewsResponse> result = newsService.getAllNews(pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        assertEquals("New Semester Starts", result.getContent().get(0).getTitle());
    }
}
