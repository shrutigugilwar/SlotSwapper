package com.slotswapper.repository;

import com.slotswapper.model.Event;
import com.slotswapper.model.EventStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByUserId(Long userId);
    
    List<Event> findByUserIdAndStatus(Long userId, EventStatus status);
    
    @Query("SELECT e FROM Event e WHERE e.status = :status AND e.userId != :userId")
    List<Event> findSwappableSlotsByOtherUsers(@Param("status") EventStatus status, @Param("userId") Long userId);
}
