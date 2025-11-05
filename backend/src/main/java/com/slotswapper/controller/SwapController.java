package com.slotswapper.controller;

import com.slotswapper.dto.SwapRequestDto;
import com.slotswapper.dto.SwapResponseDto;
import com.slotswapper.model.Event;
import com.slotswapper.model.SwapRequest;
import com.slotswapper.service.EventService;
import com.slotswapper.service.SwapService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class SwapController {
    
    private final SwapService swapService;
    private final EventService eventService;
    
    @GetMapping("/swappable-slots")
    public ResponseEntity<List<Event>> getSwappableSlots() {
        return ResponseEntity.ok(eventService.getSwappableSlots());
    }
    
    @PostMapping("/swap-request")
    public ResponseEntity<SwapRequest> createSwapRequest(@Valid @RequestBody SwapRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(swapService.createSwapRequest(request));
    }
    
    @PostMapping("/swap-response/{requestId}")
    public ResponseEntity<SwapRequest> respondToSwapRequest(
            @PathVariable Long requestId, 
            @Valid @RequestBody SwapResponseDto response) {
        return ResponseEntity.ok(swapService.respondToSwapRequest(requestId, response));
    }
    
    @GetMapping("/swap-requests/incoming")
    public ResponseEntity<List<SwapRequest>> getIncomingRequests() {
        return ResponseEntity.ok(swapService.getIncomingRequests());
    }
    
    @GetMapping("/swap-requests/outgoing")
    public ResponseEntity<List<SwapRequest>> getOutgoingRequests() {
        return ResponseEntity.ok(swapService.getOutgoingRequests());
    }
    
    @GetMapping("/swap-requests/all")
    public ResponseEntity<List<SwapRequest>> getAllMyRequests() {
        return ResponseEntity.ok(swapService.getAllMyRequests());
    }
}
