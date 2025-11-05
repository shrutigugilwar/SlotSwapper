package com.slotswapper.service;

import com.slotswapper.dto.SwapRequestDto;
import com.slotswapper.dto.SwapResponseDto;
import com.slotswapper.model.*;
import com.slotswapper.repository.EventRepository;
import com.slotswapper.repository.SwapRequestRepository;
import com.slotswapper.security.CustomUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SwapService {
    
    private final SwapRequestRepository swapRequestRepository;
    private final EventRepository eventRepository;
    private final CustomUserDetailsService userDetailsService;
    
    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userDetailsService.loadUserEntityByEmail(email);
    }
    
    @Transactional
    public SwapRequest createSwapRequest(SwapRequestDto request) {
        User currentUser = getCurrentUser();
        
        // Validate requester's event
        Event myEvent = eventRepository.findById(request.getMySlotId())
                .orElseThrow(() -> new RuntimeException("Your slot not found"));
        
        if (!myEvent.getUserId().equals(currentUser.getId())) {
            throw new RuntimeException("You don't own this slot");
        }
        
        if (myEvent.getStatus() != EventStatus.SWAPPABLE) {
            throw new RuntimeException("Your slot is not swappable");
        }
        
        // Validate requested event
        Event theirEvent = eventRepository.findById(request.getTheirSlotId())
                .orElseThrow(() -> new RuntimeException("Requested slot not found"));
        
        if (theirEvent.getUserId().equals(currentUser.getId())) {
            throw new RuntimeException("Cannot swap with your own slot");
        }
        
        if (theirEvent.getStatus() != EventStatus.SWAPPABLE) {
            throw new RuntimeException("Requested slot is not swappable");
        }
        
        // Update both events to SWAP_PENDING
        myEvent.setStatus(EventStatus.SWAP_PENDING);
        theirEvent.setStatus(EventStatus.SWAP_PENDING);
        eventRepository.save(myEvent);
        eventRepository.save(theirEvent);
        
        // Create swap request
        SwapRequest swapRequest = new SwapRequest();
        swapRequest.setRequester(currentUser);
        swapRequest.setRequestedFrom(theirEvent.getOwner());
        swapRequest.setRequesterEvent(myEvent);
        swapRequest.setRequestedEvent(theirEvent);
        swapRequest.setStatus(SwapRequestStatus.PENDING);
        
        return swapRequestRepository.save(swapRequest);
    }
    
    @Transactional
    public SwapRequest respondToSwapRequest(Long requestId, SwapResponseDto response) {
        User currentUser = getCurrentUser();
        
        SwapRequest swapRequest = swapRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Swap request not found"));
        
        if (!swapRequest.getRequestedFrom().getId().equals(currentUser.getId())) {
            throw new RuntimeException("You are not authorized to respond to this request");
        }
        
        if (swapRequest.getStatus() != SwapRequestStatus.PENDING) {
            throw new RuntimeException("This swap request has already been processed");
        }
        
        Event requesterEvent = swapRequest.getRequesterEvent();
        Event requestedEvent = swapRequest.getRequestedEvent();
        
        if (response.getAccepted()) {
            // Accept: Swap the owners
            User requester = swapRequest.getRequester();
            User requestedFrom = swapRequest.getRequestedFrom();
            
            requesterEvent.setOwner(requestedFrom);
            requestedEvent.setOwner(requester);
            
            requesterEvent.setStatus(EventStatus.BUSY);
            requestedEvent.setStatus(EventStatus.BUSY);
            
            swapRequest.setStatus(SwapRequestStatus.ACCEPTED);
        } else {
            // Reject: Reset both events to SWAPPABLE
            requesterEvent.setStatus(EventStatus.SWAPPABLE);
            requestedEvent.setStatus(EventStatus.SWAPPABLE);
            
            swapRequest.setStatus(SwapRequestStatus.REJECTED);
        }
        
        eventRepository.save(requesterEvent);
        eventRepository.save(requestedEvent);
        
        return swapRequestRepository.save(swapRequest);
    }
    
    public List<SwapRequest> getIncomingRequests() {
        User currentUser = getCurrentUser();
        return swapRequestRepository.findByRequestedFromIdAndStatus(currentUser.getId(), SwapRequestStatus.PENDING);
    }
    
    public List<SwapRequest> getOutgoingRequests() {
        User currentUser = getCurrentUser();
        return swapRequestRepository.findByRequesterIdAndStatus(currentUser.getId(), SwapRequestStatus.PENDING);
    }
    
    public List<SwapRequest> getAllMyRequests() {
        User currentUser = getCurrentUser();
        List<SwapRequest> incoming = swapRequestRepository.findByRequestedFromId(currentUser.getId());
        List<SwapRequest> outgoing = swapRequestRepository.findByRequesterId(currentUser.getId());
        incoming.addAll(outgoing);
        return incoming;
    }
}
