// GoalSettingRequest.java
package com.incture.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public class GoalSettingRequest {
    @NotBlank @Size(max=64)
    public String type;
    @Positive @Max(10000000)
    public int targetValue;
    @NotBlank @Size(max=32)
    public String frequency;
    @NotNull
    public LocalDate startDate;
    @NotNull
    public LocalDate endDate;
}
