package uniconnect_backend.chat.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class ChatContactResponse {
    private UUID contactId;
    private String contactName;
    private String lastMessage;
    private LocalDateTime lastMessageAt;
    private long unreadCount;
}
