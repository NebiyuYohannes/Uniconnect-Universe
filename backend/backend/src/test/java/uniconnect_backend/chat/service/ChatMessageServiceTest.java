package uniconnect_backend.chat.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import uniconnect_backend.chat.dto.ChatMessageResponse;
import uniconnect_backend.chat.dto.SendMessageRequest;
import uniconnect_backend.chat.entity.ChatMessage;
import uniconnect_backend.chat.repository.ChatMessageRepository;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ChatMessageServiceTest {

    @Mock
    private ChatMessageRepository chatMessageRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ChatMessageService chatMessageService;

    private User sender;
    private User receiver;

    @BeforeEach
    void setUp() {
        sender = User.builder()
                .id(UUID.randomUUID())
                .email("sender@example.com")
                .fullName("Sender Name")
                .build();

        receiver = User.builder()
                .id(UUID.randomUUID())
                .email("receiver@example.com")
                .fullName("Receiver Name")
                .build();

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("sender@example.com", null)
        );
    }

    @Test
    void sendMessage_Success() {
        SendMessageRequest request = new SendMessageRequest();
        request.setReceiverId(receiver.getId());
        request.setContent("Hello there!");

        ChatMessage savedMessage = ChatMessage.builder()
                .id(UUID.randomUUID())
                .sender(sender)
                .receiver(receiver)
                .content(request.getContent())
                .sentAt(LocalDateTime.now())
                .isRead(false)
                .build();

        when(userRepository.findByEmail("sender@example.com")).thenReturn(Optional.of(sender));
        when(userRepository.findById(receiver.getId())).thenReturn(Optional.of(receiver));
        when(chatMessageRepository.save(any(ChatMessage.class))).thenReturn(savedMessage);

        ChatMessageResponse response = chatMessageService.sendMessage(request);

        assertNotNull(response);
        assertEquals("Hello there!", response.getContent());
        assertEquals(sender.getId(), response.getSenderId());
        assertEquals(receiver.getId(), response.getReceiverId());
    }
}
