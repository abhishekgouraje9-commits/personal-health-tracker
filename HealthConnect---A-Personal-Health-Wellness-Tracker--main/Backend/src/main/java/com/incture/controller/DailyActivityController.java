package com.incture.controller;

import com.incture.dto.DailyActivityRequest;
import com.incture.entity.DailyActivity;
import com.incture.entity.User;
import com.incture.repository.UserRepository;
import com.incture.service.DailyActivityService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/activity")
public class DailyActivityController {

    private final DailyActivityService activityService;
    private final UserRepository userRepository;

    public DailyActivityController(DailyActivityService activityService, UserRepository userRepository) {
        this.activityService = activityService;
        this.userRepository = userRepository;
    }

    // Helper method to load the authenticated user
    private User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    // CREATE
    @PostMapping
    public DailyActivity createActivity(@AuthenticationPrincipal(expression = "username") String email,
                                        @jakarta.validation.Valid @RequestBody DailyActivityRequest request) {

        User user = getCurrentUser(email);

        return activityService.createActivity(user, request);
    }

    // GET ALL ACTIVITIES FOR USER
    @GetMapping
    public List<DailyActivity> getActivities(@AuthenticationPrincipal(expression = "username") String email) {
        User user = getCurrentUser(email);
        return activityService.getActivities(user);
    }

    // GET ACTIVITIES BY DATE
    @GetMapping("/byDate")
    public List<DailyActivity> getActivitiesByDate(@AuthenticationPrincipal(expression = "username") String email,
                                                   @RequestParam("date") String dateString) {
        User user = getCurrentUser(email);
        LocalDate date = LocalDate.parse(dateString);
        return activityService.getActivitiesByDate(user, date);
    }

    // GET ACTIVITY BY ID
    @GetMapping("/{id}")
    public DailyActivity getActivityById(@AuthenticationPrincipal(expression = "username") String email,
                                         @PathVariable Long id) {
        User user = getCurrentUser(email);
        DailyActivity activity = activityService.getActivityById(id)
                .orElseThrow(() -> new RuntimeException("Activity not found with id: " + id));

        if (!activity.getUser().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        }
        return activity;
    }

    // UPDATE ACTIVITY
    @PutMapping("/{id}")
    public DailyActivity updateActivity(@AuthenticationPrincipal(expression = "username") String email,
                                        @PathVariable Long id,
                                        @jakarta.validation.Valid @RequestBody DailyActivityRequest request) {
        User user = getCurrentUser(email);
        return activityService.updateActivity(id, user, request);
    }

    // DELETE ACTIVITY
    @DeleteMapping("/{id}")
    public String deleteActivity(@AuthenticationPrincipal(expression = "username") String email,
                                 @PathVariable Long id) {
        User user = getCurrentUser(email);
        activityService.deleteActivity(id, user);
        return "Activity deleted successfully!";
    }
}
