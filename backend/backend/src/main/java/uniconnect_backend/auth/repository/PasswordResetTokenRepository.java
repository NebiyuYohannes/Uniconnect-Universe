package uniconnect_backend.auth.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uniconnect_backend.auth.entity.PasswordResetToken;
import uniconnect_backend.user.entity.User;

import java.util.Optional;
import java.util.UUID;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, UUID> {
    Optional<PasswordResetToken> findByToken(String token);
    void deleteByUser(User user);
}
