package com.slotswapper.service;

import com.slotswapper.dto.EventRequest;
import com.slotswapper.model.Event;
import com.slotswapper.model.EventStatus;
import com.slotswapper.model.User;
import com.slotswapper.repository.EventRepository;
import com.slotswapper.security.CustomUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EventService {
    
    private final EventRepository eventRepository;
    private final CustomUserDetailsService userDetailsService;
    
    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userDetailsService.loadUserEntityByEmail(email);
    }
    
    @Transactional
    public Event createEvent(EventRequest request) {
        User currentUser = getCurrentUser();
        
        Event event = new Event();
        event.setTitle(request.getTitle());
        event.setStartTime(request.getStartTime());
        event.setEndTime(request.getEndTime());
        event.setStatus(request.getStatus());
        event.setOwner(currentUser);
        
        return eventRepository.save(event);
    }
    
    public List<Event> getMyEvents() {
        User currentUser = getCurrentUser();
        return eventRepository.findByUserId(currentUser.getId());
    }
    
    public Event getEventById(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        
        User currentUser = getCurrentUser();
        if (!event.getUserId().equals(currentUser.getId())) {
            throw new RuntimeException("Unauthorized access to event");
        }
        
        return event;
    }
    
    @Transactional
    public Event updateEvent(Long id, EventRequest request) {
        Event event = getEventById(id);
        
        event.setTitle(request.getTitle());
        event.setStartTime(request.getStartTime());
        event.setEndTime(request.getEndTime());
        event.setStatus(request.getStatus());
        
        return eventRepository.save(event);
    }
    
    @Transactional
    public void deleteEvent(Long id) {
        Event event = getEventById(id);
        eventRepository.delete(event);
    }
    
    @Transactional
    public Event updateEventStatus(Long id, EventStatus status) {
        Event event = getEventById(id);
        event.setStatus(status);
        return eventRepository.save(event);
    }
    
    public List<Event> getSwappableSlots() {
        User currentUser = getCurrentUser();
        return eventRepository.findSwappableSlotsByOtherUsers(EventStatus.SWAPPABLE, currentUser.getId());
    }
    
    public List<Event> getMySwappableSlots() {
        User currentUser = getCurrentUser();
        return eventRepository.findByUserIdAndStatus(currentUser.getId(), EventStatus.SWAPPABLE);
    }
}
