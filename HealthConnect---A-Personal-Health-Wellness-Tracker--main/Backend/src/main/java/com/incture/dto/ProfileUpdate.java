package com.incture.dto;

import jakarta.validation.constraints.*;

public record ProfileUpdate(@NotBlank @Size(max=100) String name, @Min(1) @Max(125) int age,
                            @Positive @Max(120) double height, @Positive @Max(1000) double weight) {}
