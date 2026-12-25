package com.incture.controller;

import com.incture.dto.WaterIntakeRequest;
import com.incture.entity.User;
import com.incture.entity.WaterIntake;
import com.incture.repository.UserRepository;
import com.incture.service.WaterIntakeService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/water")
public class WaterIntakeController {

    private final WaterIntakeService service;
    private final UserRepository userRepository;

    public WaterIntakeController(WaterIntakeService service, UserRepository userRepository) {
        this.service = service;
        this.userRepository = userRepository;
    }

    private User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping
    public WaterIntake create(@AuthenticationPrincipal(expression = "username") String email, @jakarta.validation.Valid @RequestBody WaterIntakeRequest request) {
        User user = getCurrentUser(email);
        return service.addWaterIntake(user, request);
    }

    @GetMapping
    public List<WaterIntake> getAll(@AuthenticationPrincipal(expression = "username") String email) {
        User user = getCurrentUser(email);
        return service.getAll(user);
    }

    @GetMapping("/byDate")
    public List<WaterIntake> getByDate(@AuthenticationPrincipal(expression = "username") String email, @RequestParam String date) {
        User user = getCurrentUser(email);
        LocalDate localDate = LocalDate.parse(date);
        return service.getByDate(user, localDate);
    }

    @PutMapping("/{id}")
    public WaterIntake update(@AuthenticationPrincipal(expression = "username") String email, @PathVariable Long id, @jakarta.validation.Valid @RequestBody WaterIntakeRequest request) {
        User user = getCurrentUser(email);
        return service.updateWaterIntake(id, user, request);
    }

    @DeleteMapping("/{id}")
    public String delete(@AuthenticationPrincipal(expression = "username") String email, @PathVariable Long id) {
        User user = getCurrentUser(email);
        service.deleteWaterIntake(id, user);
        return "Water intake deleted successfully";
    }
}
