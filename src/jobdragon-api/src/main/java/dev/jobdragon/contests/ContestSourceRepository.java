package dev.jobdragon.contests;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

interface ContestSourceRepository extends JpaRepository<ContestSource, UUID> {

    List<ContestSource> findByUserIdOrderByCreatedAtAsc(UUID userId);

    Optional<ContestSource> findByIdAndUserId(UUID id, UUID userId);

    boolean existsByUserIdAndUrl(UUID userId, String url);

    long countByUserId(UUID userId);
}
