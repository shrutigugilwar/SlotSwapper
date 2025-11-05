package com.slotswapper.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SwapResponseDto {
    
    @NotNull(message = "Acceptance decision is required")
    private Boolean accepted;
}
