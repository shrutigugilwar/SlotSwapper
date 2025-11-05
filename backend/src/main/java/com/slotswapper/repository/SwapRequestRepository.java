package com.slotswapper.repository;

import com.slotswapper.model.SwapRequest;
import com.slotswapper.model.SwapRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SwapRequestRepository extends JpaRepository<SwapRequest, Long> {
    List<SwapRequest> findByRequesterId(Long requesterId);
    
    List<SwapRequest> findByRequestedFromId(Long requestedFromId);
    
    List<SwapRequest> findByRequesterIdAndStatus(Long requesterId, SwapRequestStatus status);
    
    List<SwapRequest> findByRequestedFromIdAndStatus(Long requestedFromId, SwapRequestStatus status);
}
