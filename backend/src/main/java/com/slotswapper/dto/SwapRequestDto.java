package com.slotswapper.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SwapRequestDto {
    
    @NotNull(message = "Your slot ID is required")
    private Long mySlotId;
    
    @NotNull(message = "Their slot ID is required")
    private Long theirSlotId;
}
