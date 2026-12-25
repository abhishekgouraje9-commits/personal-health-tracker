package com.incture.controller;

import com.incture.dto.SleepRecordRequest;
import com.incture.entity.SleepRecord;
import com.incture.entity.User;
import com.incture.repository.UserRepository;
import com.incture.service.SleepRecordService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/sleep")
public class SleepRecordController {

    private final SleepRecordService service;
    private final UserRepository userRepository;

    public SleepRecordController(SleepRecordService service, UserRepository userRepository) {
        this.service = service;
        this.userRepository = userRepository;
    }

    private User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping
    public SleepRecord create(@AuthenticationPrincipal(expression = "username") String email, @jakarta.validation.Valid @RequestBody SleepRecordRequest request) {
        User user = getCurrentUser(email);
        return service.create(user, request);
    }

    @GetMapping
    public List<SleepRecord> getAll(@AuthenticationPrincipal(expression = "username") String email) {
        User user = getCurrentUser(email);
        return service.getAll(user);
    }

    @GetMapping("/byDate")
    public List<SleepRecord> getByDate(@AuthenticationPrincipal(expression = "username") String email, @RequestParam String date) {
        User user = getCurrentUser(email);
        LocalDate localDate = LocalDate.parse(date);
        return service.getByDate(user, localDate);
    }

    @GetMapping("/{id}")
    public SleepRecord getById(@AuthenticationPrincipal(expression = "username") String email, @PathVariable Long id) {
        User user = getCurrentUser(email);
        SleepRecord record = service.getById(id)
                .orElseThrow(() -> new RuntimeException("Not found"));

        if (!record.getUser().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        }
        return record;
    }

    @PutMapping("/{id}")
    public SleepRecord update(@AuthenticationPrincipal(expression = "username") String email, @PathVariable Long id, @jakarta.validation.Valid @RequestBody SleepRecordRequest request) {
        User user = getCurrentUser(email);
        return service.update(id, user, request);
    }

    @DeleteMapping("/{id}")
    public String delete(@AuthenticationPrincipal(expression = "username") String email, @PathVariable Long id) {
        User user = getCurrentUser(email);
        service.delete(id, user);
        return "Sleep record deleted successfully";
    }
}
