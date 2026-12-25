// GoalSettingController.java
package com.incture.controller;

import com.incture.dto.GoalSettingRequest;
import com.incture.entity.GoalSetting;
import com.incture.entity.User;
import com.incture.repository.UserRepository;
import com.incture.service.GoalSettingService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/goals")
public class GoalSettingController {

    private final GoalSettingService service;
    private final UserRepository userRepo;

    public GoalSettingController(GoalSettingService service, UserRepository userRepo) {
        this.service = service;
        this.userRepo = userRepo;
    }

    private User getCurrentUser(String email) {
        return userRepo.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping
    public GoalSetting setGoal(@AuthenticationPrincipal(expression = "username") String email,
                               @jakarta.validation.Valid @RequestBody GoalSettingRequest request) {
        User user = getCurrentUser(email);
        return service.createGoal(user, request);
    }

    @GetMapping
    public List<GoalSetting> getGoals(@AuthenticationPrincipal(expression = "username") String email) {
        User user = getCurrentUser(email);
        return service.getGoals(user);
    }

    @DeleteMapping("/{id}")
    public String deleteGoal(@AuthenticationPrincipal(expression = "username") String email,
                             @PathVariable Long id) {
        User user = getCurrentUser(email);
        service.deleteGoal(user, id);
        return "Goal deleted successfully.";
    }
}
