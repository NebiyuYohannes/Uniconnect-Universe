package uniconnect_backend.notification.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uniconnect_backend.notification.entity.Notification;
import uniconnect_backend.user.entity.User;

import java.util.List;
import java.util.UUID;

public interface NotificationRepository extends JpaRepository<Notification, UUID> {
    List<Notification> findByUserOrderByCreatedAtDesc(User user);
    List<Notification> findByUserAndIsReadFalse(User user);
}
