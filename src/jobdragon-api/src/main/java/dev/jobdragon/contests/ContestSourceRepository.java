package dev.jobdragon.contests;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

interface ContestSourceRepository extends JpaRepository<ContestSource, UUID> {

    List<ContestSource> findByUserIdOrderByCreatedAtAsc(UUID userId);

    Optional<ContestSource> findByIdAndUserId(UUID id, UUID userId);

    java.util.Optional<ContestSource> findByUserIdAndUrl(UUID userId, String url);

    long countByUserId(UUID userId);

    List<ContestSource> findByEnabledTrue();

    /** Atualiza só o resultado da busca: uma fonte excluída durante a leitura não volta a existir. */
    @Modifying
    @Transactional
    @Query("update ContestSource s set s.lastCheckedAt = :at, s.lastStatus = :status where s.id = :id")
    void markChecked(@Param("id") UUID id, @Param("at") Instant at, @Param("status") String status);
}
