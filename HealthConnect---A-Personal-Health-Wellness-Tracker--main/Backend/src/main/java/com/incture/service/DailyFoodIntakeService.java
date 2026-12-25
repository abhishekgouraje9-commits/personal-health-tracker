package com.incture.service;

import com.incture.dto.DailyFoodIntakeRequest;
import com.incture.entity.DailyFoodIntake;
import com.incture.entity.User;
import com.incture.repository.DailyFoodIntakeRepository;
import com.incture.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
@org.springframework.transaction.annotation.Transactional
public class DailyFoodIntakeService {

    private final DailyFoodIntakeRepository foodRepository;
    private final UserRepository userRepository;

    public DailyFoodIntakeService(DailyFoodIntakeRepository foodRepository, UserRepository userRepository) {
        this.foodRepository = foodRepository;
        this.userRepository = userRepository;
    }

    // Illustrative portions for the portfolio. The picker and the saved record
    // use the same catalog. These numbers are not clinical measurements.
    public record Portion(String meal, String label, int cal, double protein, double carbs, double fats) {}
    public static final List<Portion> CATALOG = List.of(
        new Portion("breakfast", "Vegetable Poha", 180, 4, 30, 6),
        new Portion("breakfast", "Masala Oats", 200, 5, 32, 7),
        new Portion("breakfast", "Idli with Sambar", 180, 6, 33, 3),
        new Portion("breakfast", "Egg Bhurji", 160, 12, 3, 11),
        new Portion("breakfast", "Milk", 120, 6, 12, 5),
        new Portion("breakfast", "Boiled Eggs", 150, 12, 1, 10),
        new Portion("lunch", "Dal (Moong/Tur)", 180, 9, 30, 2),
        new Portion("lunch", "Mixed Vegetable Sabzi", 140, 4, 17, 6),
        new Portion("lunch", "Brown Rice", 130, 2.5, 28, 1),
        new Portion("lunch", "Paneer Curry", 260, 18, 6, 18),
        new Portion("lunch", "Rajma", 200, 11, 30, 4),
        new Portion("dinner", "Light Dal", 140, 8, 22, 2),
        new Portion("dinner", "Grilled Paneer", 260, 18, 6, 18),
        new Portion("dinner", "Vegetable Soup", 80, 2, 10, 3),
        new Portion("dinner", "Moong Dal Khichdi", 220, 8, 38, 4),
        new Portion("snacks", "Apple", 95, 0.5, 25, 0.3),
        new Portion("snacks", "Orange", 60, 1, 15, 0.2),
        new Portion("snacks", "Roasted Makhana", 110, 3, 19, 2),
        new Portion("snacks", "Boiled Chana", 160, 9, 27, 3),
        new Portion("snacks", "Papaya", 55, 1, 14, 0.2)
    );

    public Optional<DailyFoodIntake> getFoodById(Long id) {
        return foodRepository.findById(id);
    }

    public DailyFoodIntake createFoodIntake(User user, DailyFoodIntakeRequest request) {
        DailyFoodIntake record = new DailyFoodIntake();
        record.setIntakeDate(request.getIntakeDate());
        record.setBreakfastFoods(request.getBreakfastFoods());
        record.setBreakfastQty(request.getBreakfastQty());
        record.setLunchFoods(request.getLunchFoods());
        record.setLunchQty(request.getLunchQty());
        record.setDinnerFoods(request.getDinnerFoods());
        record.setDinnerQty(request.getDinnerQty());
        record.setSnacksFoods(request.getSnacksFoods());
        record.setSnacksQty(request.getSnacksQty());
        record.setNotes(request.getNotes());
        record.setUser(user);

        calculateNutritionAndGrantExp(record, user);
        return foodRepository.save(record);
    }

    private void calculateNutritionAndGrantExp(DailyFoodIntake record, User user) {
        double totalCalories = 0, totalProtein = 0, totalCarbs = 0, totalFats = 0;

        double[][] results = {
            processList(record.getBreakfastFoods(), record.getBreakfastQty()),
            processList(record.getLunchFoods(), record.getLunchQty()),
            processList(record.getDinnerFoods(), record.getDinnerQty()),
            processList(record.getSnacksFoods(), record.getSnacksQty())
        };

        for (double[] meal : results) {
            totalCalories += meal[0];
            totalProtein += meal[1];
            totalCarbs += meal[2];
            totalFats += meal[3];
        }

        if (totalCalories == 0) throw new IllegalArgumentException("Choose a meal");
        record.setTotalCalories(totalCalories);
        record.setTotalProtein(totalProtein);
        record.setTotalCarbs(totalCarbs);
        record.setTotalFats(totalFats);

        int gainedExp = (totalProtein > 60) ? 100 : 40;
        record.setXpEarned(gainedExp);
        if (record.getId() == null) updateSystemUserLevel(user, gainedExp);
    }

    private void updateSystemUserLevel(User user, int gainedExp) {
        int currentExp = user.getExp() + gainedExp;
        int currentLevel = user.getLevel();
        int threshold = currentLevel * 500;

        if (currentExp >= threshold) {
            user.setLevel(currentLevel + 1);
            user.setExp(currentExp - threshold);
        } else {
            user.setExp(currentExp);
        }
        userRepository.save(user);
    }
 // ✅ FIX: Added the missing UPDATE method
    public DailyFoodIntake updateFood(Long id, User user, DailyFoodIntakeRequest request) {
        // 1. Find existing record
        DailyFoodIntake record = foodRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("SYSTEM_ERROR: Resource not found at ID: " + id));

        // 2. Security Check: Ensure Hunter owns the log
        if (!record.getUser().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        }

        // 3. Update basic fields
        record.setIntakeDate(request.getIntakeDate());
        record.setBreakfastFoods(request.getBreakfastFoods());
        record.setBreakfastQty(request.getBreakfastQty());
        record.setLunchFoods(request.getLunchFoods());
        record.setLunchQty(request.getLunchQty());
        record.setDinnerFoods(request.getDinnerFoods());
        record.setDinnerQty(request.getDinnerQty());
        record.setSnacksFoods(request.getSnacksFoods());
        record.setSnacksQty(request.getSnacksQty());
        record.setNotes(request.getNotes());

        // 4. 🔥 CRITICAL: Re-calculate nutrition based on new data
        // This ensures macros don't stay 0g after an update
        calculateNutritionAndGrantExp(record, user);

        // 5. Save and return
        return foodRepository.save(record);
    }

    private double[] processList(List<String> foods, List<Integer> qtys) {
        double calories = 0, protein = 0, carbs = 0, fats = 0;
        if (foods == null && qtys == null) return new double[4];
        if (foods == null || qtys == null || foods.size() != qtys.size())
            throw new IllegalArgumentException("A quantity is required for each food");
        for (int i = 0; i < foods.size(); i++) {
            String name = foods.get(i);
            Integer qty = qtys.get(i);
            if (qty == null || qty < 1 || qty > 100) throw new IllegalArgumentException("Invalid quantity");
            Portion portion = CATALOG.stream().filter(p -> p.label().equals(name)).findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unknown food"));
            calories += portion.cal() * qty;
            protein += portion.protein() * qty;
            carbs += portion.carbs() * qty;
            fats += portion.fats() * qty;
        }
        return new double[]{calories, protein, carbs, fats};
    }

    public List<DailyFoodIntake> getFoodRecords(User user) {
        return foodRepository.findByUser(user);
    }
    
    public List<DailyFoodIntake> getFoodByDate(User user, LocalDate date) {
        return foodRepository.findByUserAndIntakeDate(user, date);
    }

    public void deleteFood(Long id, User user) {
        DailyFoodIntake record = foodRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Record not found"));
        if (!record.getUser().getId().equals(user.getId())) throw new org.springframework.security.access.AccessDeniedException("Access denied");
        foodRepository.delete(record);
    }
}