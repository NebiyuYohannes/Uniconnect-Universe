package uniconnect_backend.chat.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uniconnect_backend.chat.dto.ChatContactResponse;
import uniconnect_backend.chat.dto.ChatMessageResponse;
import uniconnect_backend.chat.dto.SendMessageRequest;
import uniconnect_backend.chat.entity.ChatMessage;
import uniconnect_backend.chat.repository.ChatMessageRepository;
import uniconnect_backend.common.exception.ResourceNotFoundException;
import uniconnect_backend.user.entity.User;
import uniconnect_backend.user.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ChatMessageService {

    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;

    public ChatMessageResponse sendMessage(SendMessageRequest request) {
        String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User sender = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Sender not found"));

        User receiver = userRepository.findById(request.getReceiverId())
                .orElseThrow(() -> new ResourceNotFoundException("Receiver not found"));

        ChatMessage message = ChatMessage.builder()
                .sender(sender)
                .receiver(receiver)
                .content(request.getContent())
                .sentAt(LocalDateTime.now())
                .isRead(false)
                .build();

        ChatMessage savedMessage = chatMessageRepository.save(message);
        
        return mapToResponse(savedMessage);
    }

    public List<ChatMessageResponse> getConversation(java.util.UUID otherUserId) {
        String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        User otherUser = userRepository.findById(otherUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Other user not found"));

        List<ChatMessage> conversation = chatMessageRepository.findConversation(currentUser, otherUser);

        
        boolean updated = false;
        for (ChatMessage msg : conversation) {
            if (msg.getReceiver().getId().equals(currentUser.getId()) && !msg.isRead()) {
                msg.setRead(true);
                updated = true;
            }
        }
        
        if (updated) {
            chatMessageRepository.saveAll(conversation);
        }

        return conversation.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ChatContactResponse> getContacts() {
        String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<User> contacts = chatMessageRepository.findChatContacts(currentUser);

        return contacts.stream().map(contact -> {
            ChatMessage lastMessage = chatMessageRepository.findLastMessage(currentUser, contact);
            long unreadCount = chatMessageRepository.countBySenderAndReceiverAndIsReadFalse(contact, currentUser);

            return ChatContactResponse.builder()
                    .contactId(contact.getId())
                    .contactName(contact.getFullName())
                    .lastMessage(lastMessage != null ? lastMessage.getContent() : "")
                    .lastMessageAt(lastMessage != null ? lastMessage.getSentAt() : null)
                    .unreadCount(unreadCount)
                    .build();
        }).collect(Collectors.toList());
    }

    private ChatMessageResponse mapToResponse(ChatMessage message) {
        return ChatMessageResponse.builder()
                .id(message.getId())
                .senderId(message.getSender().getId())
                .senderName(message.getSender().getFullName())
                .receiverId(message.getReceiver().getId())
                .receiverName(message.getReceiver().getFullName())
                .content(message.getContent())
                .sentAt(message.getSentAt())
                .isRead(message.isRead())
                .build();
    }
}
