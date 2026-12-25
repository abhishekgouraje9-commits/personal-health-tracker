package com.incture.controller;

import com.incture.entity.*;
import com.incture.repository.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.io.PrintWriter;
import java.util.Locale;

@RestController
@RequestMapping("/export")
public class ExportController {

    @Autowired private SleepRecordRepository sleepRepo;
    @Autowired private WaterIntakeRepository waterRepo;
    @Autowired private MoodEntryRepository moodRepo;
    @Autowired private DailyActivityRepository activityRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private DailyFoodIntakeRepository foodRepo;
    @Autowired private DailyProgressRepository progressRepo;
    @Autowired private GoalSettingRepository goalRepo;

    private static String csv(String text) {
        if (text == null) return "";
        if (text.stripLeading().matches("(?s)^[=+@-].*")) text = "'" + text;
        return "\"" + text.replace("\"", "\"\"") + "\"";
    }

    @GetMapping("/all")
    public void exportAllData(@AuthenticationPrincipal(expression = "username") String email, HttpServletResponse response) throws Exception {
        User user = userRepo.findByEmail(email).orElseThrow();

        // Setup response
        response.setContentType("text/csv;charset=UTF-8");
        response.setHeader("Content-Disposition", "attachment; filename=\"health_data.csv\"");

        PrintWriter writer = response.getWriter();


        // SLEEP
        writer.println("Sleep Records");
        writer.println("Date,Start Time,End Time,Hours,Rating,Notes");
        for (SleepRecord s : sleepRepo.findByUser(user)) {
            writer.printf(Locale.ROOT, "%s,%s,%s,%.2f,%d,%s%n",
                    s.getSleepDate(), s.getSleepStartTime(), s.getSleepEndTime(),
                    s.getSleepHours(), s.getQualityRating(), csv(s.getNotes()));
        }

        // WATER
        writer.println("\nWater Intake");
        writer.println("Date,Amount (liters)");
        for (WaterIntake w : waterRepo.findByUser(user)) {
            writer.printf(Locale.ROOT, "%s,%.2f%n", w.getIntakeDate(), w.getAmountInLiters());
        }

        // MOOD
        writer.println("\nMood Entries");
        writer.println("Date,Mood Rating,Notes");
        for (MoodEntry m : moodRepo.findByUser(user)) {
            writer.printf(Locale.ROOT, "%s,%d,%s%n", m.getEntryDate(), m.getMoodRating(), csv(m.getNotes()));
        }

        // ACTIVITY
        writer.println("\nDaily Activities");
        writer.println("Date,Steps,Calories,Workout Type,Duration (mins)");
        for (DailyActivity a : activityRepo.findByUser(user)) {
            writer.printf(Locale.ROOT, "%s,%d,%d,%s,%d%n",
                    a.getActivityDate(), a.getStepsTaken(), a.getCaloriesBurned(),
                    csv(a.getWorkoutType()), a.getDurationMinutes());
        }

        writer.println("\nFood Intake");
        writer.println("Date,Calories,Protein,Carbs,Fats,Notes");
        for (DailyFoodIntake f : foodRepo.findByUser(user))
            writer.printf(Locale.ROOT, "%s,%.2f,%.2f,%.2f,%.2f,%s%n", f.getIntakeDate(),
                f.getTotalCalories(), f.getTotalProtein(), f.getTotalCarbs(), f.getTotalFats(), csv(f.getNotes()));
        writer.println("\nDaily Progress");
        writer.println("Date,Steps,Target Steps,Calories,Target Calories,Minutes,Target Minutes");
        for (DailyProgress d : progressRepo.findByUser(user))
            writer.printf("%s,%d,%d,%d,%d,%d,%d%n", d.getDate(), d.getStepsTaken(), d.getTargetSteps(),
                d.getCaloriesBurned(), d.getOutOfCaloriesBurned(), d.getSpendWorkoutTime(), d.getOutOfWorkoutTime());
        writer.println("\nGoals");
        writer.println("Start,End,Type,Frequency,Target");
        for (GoalSetting g : goalRepo.findByUser(user))
            writer.printf("%s,%s,%s,%s,%d%n",g.getStartDate(),g.getEndDate(),csv(g.getType()),csv(g.getFrequency()),g.getTargetValue());
        writer.flush();
        writer.close();
    }
}
