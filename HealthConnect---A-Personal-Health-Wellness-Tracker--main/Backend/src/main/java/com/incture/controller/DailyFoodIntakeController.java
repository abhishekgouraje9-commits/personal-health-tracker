package com.incture.controller;

import com.incture.dto.DailyFoodIntakeRequest;
import com.incture.entity.DailyFoodIntake;
import com.incture.entity.User;
import com.incture.repository.UserRepository;
import com.incture.service.DailyFoodIntakeService;
import com.incture.util.JwtUtil;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/food-intake")
public class DailyFoodIntakeController {

    private final DailyFoodIntakeService foodService;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    public DailyFoodIntakeController(DailyFoodIntakeService foodService,
                                     UserRepository userRepository,
                                     JwtUtil jwtUtil) {
        this.foodService = foodService;
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
    }

    // 🔐 Extract user from JWT
    private User getCurrentUser(String token) {
        String jwt = token.startsWith("Bearer ") ? token.substring(7) : token;
        String email = jwtUtil.extractUsername(jwt);

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    // ================= CREATE =================
    @PostMapping
    public ResponseEntity<DailyFoodIntake> createFoodIntake(
            @RequestHeader("Authorization") String token,
            @RequestBody DailyFoodIntakeRequest request) {

        User user = getCurrentUser(token);
        DailyFoodIntake saved = foodService.createFoodIntake(user, request);

        return ResponseEntity.ok(saved);
    }

    // ================= GET ALL =================
    @GetMapping
    public ResponseEntity<List<DailyFoodIntake>> getFoodIntakes(
            @RequestHeader("Authorization") String token) {

        User user = getCurrentUser(token);
        return ResponseEntity.ok(foodService.getFoodRecords(user));
    }

    // ================= GET BY DATE =================
    @GetMapping("/by-date")
    public ResponseEntity<List<DailyFoodIntake>> getFoodIntakesByDate(
            @RequestHeader("Authorization") String token,
            @RequestParam("date") String dateString) {

        User user = getCurrentUser(token);
        LocalDate date = LocalDate.parse(dateString);

        return ResponseEntity.ok(foodService.getFoodByDate(user, date));
    }

 // ================= GET BY ID =================
    @GetMapping("/{id}")
    public ResponseEntity<DailyFoodIntake> getFoodIntakeById(
            @RequestHeader("Authorization") String token,
            @PathVariable Long id) {

        User user = getCurrentUser(token);

        // ✅ FIX: Call getFoodById instead of getFoodRecords
        DailyFoodIntake record = foodService.getFoodById(id)
                .orElseThrow(() -> new RuntimeException("Food record not found with id: " + id));

        // 🔐 Security check
        if (!record.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("SYSTEM_ERROR: Unauthorized access to vital nutrition logs.");
        }

        return ResponseEntity.ok(record);
    }

    // ================= UPDATE =================
    @PutMapping("/{id}")
    public ResponseEntity<DailyFoodIntake> updateFoodIntake(
            @RequestHeader("Authorization") String token,
            @PathVariable Long id,
            @RequestBody DailyFoodIntakeRequest request) {

        User user = getCurrentUser(token);
        DailyFoodIntake updated = foodService.updateFood(id, user, request);

        return ResponseEntity.ok(updated);
    }

    // ================= DELETE =================
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteFoodIntake(
            @RequestHeader("Authorization") String token,
            @PathVariable Long id) {

        User user = getCurrentUser(token);
        foodService.deleteFood(id, user);

        return ResponseEntity.ok("Food intake deleted successfully!");
    }
}