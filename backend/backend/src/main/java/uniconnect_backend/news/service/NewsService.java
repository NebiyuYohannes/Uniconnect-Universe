package uniconnect_backend.news.service;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uniconnect_backend.common.exception.ResourceNotFoundException;
import uniconnect_backend.news.dto.CreateNewsRequest;
import uniconnect_backend.news.dto.NewsResponse;
import uniconnect_backend.news.entity.NewsArticle;
import uniconnect_backend.news.repository.NewsRepository;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class NewsService {

    private final NewsRepository repository;
    private final UserRepository userRepository;

    @CacheEvict(value = "news", allEntries = true)
    public NewsResponse createNews(CreateNewsRequest request) {

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        User admin = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        NewsArticle news = NewsArticle.builder()
                .admin(admin)
                .title(request.getTitle())
                .content(request.getContent())
                .category(request.getCategory())
                .createdAt(LocalDateTime.now())
                .build();

        NewsArticle saved = repository.save(news);

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "news")
    public Page<NewsResponse> getAllNews(Pageable pageable) {

        return repository.findAll(pageable)
                .map(this::mapToResponse);
    }

    @CacheEvict(value = "news", allEntries = true)
    public void deleteNewsAdmin(java.util.UUID id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("News not found");
        }
        repository.deleteById(id);
    }

    private NewsResponse mapToResponse(NewsArticle news) {

        return NewsResponse.builder()
                .id(news.getId())
                .adminName(news.getAdmin().getFullName())
                .title(news.getTitle())
                .content(news.getContent())
                .category(news.getCategory())
                .createdAt(news.getCreatedAt())
                .build();
    }
}