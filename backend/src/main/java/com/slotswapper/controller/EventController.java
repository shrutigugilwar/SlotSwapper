package com.slotswapper.controller;

import com.slotswapper.dto.EventRequest;
import com.slotswapper.model.Event;
import com.slotswapper.model.EventStatus;
import com.slotswapper.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {
    
    private final EventService eventService;
    
    @PostMapping
    public ResponseEntity<Event> createEvent(@Valid @RequestBody EventRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(eventService.createEvent(request));
    }
    
    @GetMapping
    public ResponseEntity<List<Event>> getMyEvents() {
        return ResponseEntity.ok(eventService.getMyEvents());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.getEventById(id));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Event> updateEvent(@PathVariable Long id, @Valid @RequestBody EventRequest request) {
        return ResponseEntity.ok(eventService.updateEvent(id, request));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        eventService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }
    
    @PatchMapping("/{id}/status")
    public ResponseEntity<Event> updateEventStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        EventStatus status = EventStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(eventService.updateEventStatus(id, status));
    }
    
    @GetMapping("/my-swappable")
    public ResponseEntity<List<Event>> getMySwappableSlots() {
        return ResponseEntity.ok(eventService.getMySwappableSlots());
    }
}
