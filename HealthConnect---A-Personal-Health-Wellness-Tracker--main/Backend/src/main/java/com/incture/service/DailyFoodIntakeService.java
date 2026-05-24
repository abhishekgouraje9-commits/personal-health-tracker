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
public class DailyFoodIntakeService {

    private final DailyFoodIntakeRepository foodRepository;
    private final UserRepository userRepository;

    public DailyFoodIntakeService(DailyFoodIntakeRepository foodRepository, UserRepository userRepository) {
        this.foodRepository = foodRepository;
        this.userRepository = userRepository;
    }

    private static final Map<String, double[]> nutritionMap = new HashMap<>();

    static {
        // Keys are lowercase to make searching easier
        nutritionMap.put("poha", new double[]{180, 4, 30, 6});
        nutritionMap.put("rice", new double[]{130, 2.5, 28, 0.3});
        nutritionMap.put("dal", new double[]{180, 9, 30, 2});
        nutritionMap.put("paneer", new double[]{260, 18, 6, 20});
        nutritionMap.put("milk", new double[]{120, 6, 12, 5});
        nutritionMap.put("eggs", new double[]{150, 12, 1, 10});
        nutritionMap.put("roti", new double[]{100, 3, 20, 1});
        nutritionMap.put("salad", new double[]{80, 2, 10, 1});
    }

    // ✅ FIX: Added missing method required by Controller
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

        record.setTotalCalories(totalCalories);
        record.setTotalProtein(totalProtein);
        record.setTotalCarbs(totalCarbs);
        record.setTotalFats(totalFats);

        int gainedExp = (totalProtein > 60) ? 100 : 40;
        record.setXpEarned(gainedExp);
        updateSystemUserLevel(user, gainedExp);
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
            throw new RuntimeException("ACCESS_DENIED: Unauthorized manipulation of nutrition logs.");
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
        if (foods == null || qtys == null) return new double[]{0, 0, 0, 0};

        for (int i = 0; i < foods.size(); i++) {
            // ✅ FIX: Convert input to lowercase to match the map keys
            String food = foods.get(i).toLowerCase().trim();
            int qty = qtys.get(i);

            if (nutritionMap.containsKey(food)) {
                double[] val = nutritionMap.get(food);
                calories += val[0] * qty;
                protein += val[1] * qty;
                carbs += val[2] * qty;
                fats += val[3] * qty;
            }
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
        if (!record.getUser().getId().equals(user.getId())) throw new RuntimeException("ACCESS_DENIED");
        foodRepository.delete(record);
    }
}