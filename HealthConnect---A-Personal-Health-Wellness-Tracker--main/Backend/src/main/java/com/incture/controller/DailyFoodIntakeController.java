package com.incture.controller;

import com.incture.dto.DailyFoodIntakeRequest;
import com.incture.entity.DailyFoodIntake;
import com.incture.entity.User;
import com.incture.repository.UserRepository;
import com.incture.service.DailyFoodIntakeService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/food-intake")
public class DailyFoodIntakeController {

    private final DailyFoodIntakeService foodService;
    private final UserRepository userRepository;

    public DailyFoodIntakeController(DailyFoodIntakeService foodService,
                                     UserRepository userRepository) {
        this.foodService = foodService;
        this.userRepository = userRepository;
    }

    // 🔐 Extract user from JWT
    private User getCurrentUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    @GetMapping("/catalog")
    public List<DailyFoodIntakeService.Portion> catalog() {
        return DailyFoodIntakeService.CATALOG;
    }

    // ================= CREATE =================
    @PostMapping
    public ResponseEntity<DailyFoodIntake> createFoodIntake(
            @AuthenticationPrincipal(expression = "username") String email,
            @jakarta.validation.Valid @RequestBody DailyFoodIntakeRequest request) {

        User user = getCurrentUser(email);
        DailyFoodIntake saved = foodService.createFoodIntake(user, request);

        return ResponseEntity.ok(saved);
    }

    // ================= GET ALL =================
    @GetMapping
    public ResponseEntity<List<DailyFoodIntake>> getFoodIntakes(
            @AuthenticationPrincipal(expression = "username") String email) {

        User user = getCurrentUser(email);
        return ResponseEntity.ok(foodService.getFoodRecords(user));
    }

    // ================= GET BY DATE =================
    @GetMapping({"/by-date", "/byDate"})
    public ResponseEntity<List<DailyFoodIntake>> getFoodIntakesByDate(
            @AuthenticationPrincipal(expression = "username") String email,
            @RequestParam("date") String dateString) {

        User user = getCurrentUser(email);
        LocalDate date = LocalDate.parse(dateString);

        return ResponseEntity.ok(foodService.getFoodByDate(user, date));
    }

 // ================= GET BY ID =================
    @GetMapping("/{id}")
    public ResponseEntity<DailyFoodIntake> getFoodIntakeById(
            @AuthenticationPrincipal(expression = "username") String email,
            @PathVariable Long id) {

        User user = getCurrentUser(email);

        // ✅ FIX: Call getFoodById instead of getFoodRecords
        DailyFoodIntake record = foodService.getFoodById(id)
                .orElseThrow(() -> new RuntimeException("Food record not found with id: " + id));

        // 🔐 Security check
        if (!record.getUser().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        }

        return ResponseEntity.ok(record);
    }

    // ================= UPDATE =================
    @PutMapping("/{id}")
    public ResponseEntity<DailyFoodIntake> updateFoodIntake(
            @AuthenticationPrincipal(expression = "username") String email,
            @PathVariable Long id,
            @jakarta.validation.Valid @RequestBody DailyFoodIntakeRequest request) {

        User user = getCurrentUser(email);
        DailyFoodIntake updated = foodService.updateFood(id, user, request);

        return ResponseEntity.ok(updated);
    }

    // ================= DELETE =================
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteFoodIntake(
            @AuthenticationPrincipal(expression = "username") String email,
            @PathVariable Long id) {

        User user = getCurrentUser(email);
        foodService.deleteFood(id, user);

        return ResponseEntity.ok("Food intake deleted successfully!");
    }
}