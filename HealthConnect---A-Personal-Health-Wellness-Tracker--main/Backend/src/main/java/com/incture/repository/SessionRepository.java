package com.incture.repository;

import com.incture.entity.LoginSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

public interface SessionRepository extends JpaRepository<LoginSession, String> {
    boolean existsByIdAndEmail(String id, String email);

    @Transactional @Modifying
    @Query("delete from LoginSession s where s.expiresAt < :now")
    int prune(long now);
}
