package uniconnect_backend.chat.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uniconnect_backend.chat.dto.ChatContactResponse;
import uniconnect_backend.chat.dto.ChatMessageResponse;
import uniconnect_backend.chat.dto.SendMessageRequest;
import uniconnect_backend.chat.service.ChatMessageService;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class ChatMessageController {

    private final ChatMessageService chatMessageService;

    @PostMapping("/send")
    public ResponseEntity<ChatMessageResponse> sendMessage(@Valid @RequestBody SendMessageRequest request) {
        ChatMessageResponse response = chatMessageService.sendMessage(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/history/{otherUserId}")
    public ResponseEntity<List<ChatMessageResponse>> getConversation(@PathVariable UUID otherUserId) {
        return ResponseEntity.ok(chatMessageService.getConversation(otherUserId));
    }

    @GetMapping("/contacts")
    public ResponseEntity<List<ChatContactResponse>> getContacts() {
        return ResponseEntity.ok(chatMessageService.getContacts());
    }
}
