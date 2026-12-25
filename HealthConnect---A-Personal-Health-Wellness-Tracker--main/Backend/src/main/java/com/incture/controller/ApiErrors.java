package com.incture.controller;

import java.time.format.DateTimeParseException;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.converter.HttpMessageNotReadableException;

@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler({IllegalArgumentException.class, MethodArgumentNotValidException.class,
                       DateTimeParseException.class, HttpMessageNotReadableException.class})
    ResponseEntity<?> invalid() {
        return ResponseEntity.badRequest().body(Map.of("message", "Check required fields, dates and numeric ranges."));
    }

    @ExceptionHandler(AccessDeniedException.class)
    ResponseEntity<?> forbidden() {
        return ResponseEntity.status(403).body(Map.of("message", "Access denied."));
    }
}
