package uniconnect_backend.news.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import uniconnect_backend.news.dto.CreateNewsRequest;
import uniconnect_backend.news.dto.NewsResponse;
import uniconnect_backend.news.service.NewsService;
import uniconnect_backend.security.CustomUserDetailsService;
import uniconnect_backend.security.JwtService;
import uniconnect_backend.security.TokenBlacklist;

import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(NewsController.class)
@Import(uniconnect_backend.security.SecurityConfig.class)
class NewsControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private NewsService newsService;

    @MockBean
    private TokenBlacklist tokenBlacklist;

    @MockBean
    private JwtService jwtService;

    @MockBean
    private CustomUserDetailsService userDetailsService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser(username = "admin@example.com", roles = "ADMIN")
    void createNews_Success() throws Exception {
        CreateNewsRequest request = new CreateNewsRequest();
        request.setTitle("Campus News");
        request.setContent("Details here");
        request.setCategory("Updates");

        NewsResponse response = NewsResponse.builder()
                .id(UUID.randomUUID())
                .title("Campus News")
                .adminName("Admin")
                .build();

        when(newsService.createNews(any(CreateNewsRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/news")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Campus News"));
    }

    @Test
    @WithMockUser(username = "customer@example.com", roles = "CUSTOMER")
    void createNews_ForbiddenForCustomer() throws Exception {
        CreateNewsRequest request = new CreateNewsRequest();
        request.setTitle("Campus News");
        request.setContent("Details here");
        request.setCategory("Updates");

        mockMvc.perform(post("/api/news")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    void getAllNews_Success() throws Exception {
        NewsResponse response = NewsResponse.builder()
                .id(UUID.randomUUID())
                .title("Campus News")
                .build();

        Page<NewsResponse> page = new PageImpl<>(List.of(response));

        when(newsService.getAllNews(any(Pageable.class))).thenReturn(page);

        mockMvc.perform(get("/api/news"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].title").value("Campus News"));
    }
}
