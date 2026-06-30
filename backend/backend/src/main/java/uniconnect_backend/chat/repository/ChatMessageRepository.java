package uniconnect_backend.chat.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import uniconnect_backend.chat.entity.ChatMessage;
import uniconnect_backend.user.entity.User;

import java.util.List;
import java.util.UUID;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {

    @Query("SELECT m FROM ChatMessage m WHERE (m.sender = :user1 AND m.receiver = :user2) OR (m.sender = :user2 AND m.receiver = :user1) ORDER BY m.sentAt ASC")
    List<ChatMessage> findConversation(@Param("user1") User user1, @Param("user2") User user2);

    @Query("SELECT DISTINCT u FROM User u WHERE u IN (SELECT m.sender FROM ChatMessage m WHERE m.receiver = :user) OR u IN (SELECT m.receiver FROM ChatMessage m WHERE m.sender = :user)")
    List<User> findChatContacts(@Param("user") User user);
    
    @Query("SELECT m FROM ChatMessage m WHERE (m.sender = :user1 AND m.receiver = :user2) OR (m.sender = :user2 AND m.receiver = :user1) ORDER BY m.sentAt DESC LIMIT 1")
    ChatMessage findLastMessage(@Param("user1") User user1, @Param("user2") User user2);

    long countBySenderAndReceiverAndIsReadFalse(User sender, User receiver);
}
