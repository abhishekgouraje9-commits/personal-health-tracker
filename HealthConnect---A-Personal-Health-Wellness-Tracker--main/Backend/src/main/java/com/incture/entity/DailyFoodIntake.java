package com.incture.entity;

import java.time.LocalDate;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "daily_food_intake")
public class DailyFoodIntake {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate intakeDate;

    // ✅ MULTIPLE FOODS PER MEAL
    @ElementCollection
    @OrderColumn(name = "item_order")
    private List<String> breakfastFoods;

    @ElementCollection
    @OrderColumn(name = "item_order")
    private List<Integer> breakfastQty;

    @ElementCollection
    @OrderColumn(name = "item_order")
    private List<String> lunchFoods;

    @ElementCollection
    @OrderColumn(name = "item_order")
    private List<Integer> lunchQty;

    @ElementCollection
    @OrderColumn(name = "item_order")
    private List<String> dinnerFoods;

    @ElementCollection
    @OrderColumn(name = "item_order")
    private List<Integer> dinnerQty;

    @ElementCollection
    @OrderColumn(name = "item_order")
    private List<String> snacksFoods;

    @ElementCollection
    @OrderColumn(name = "item_order")
    private List<Integer> snacksQty;

    // 🔥 Totals
    private double totalCalories;
    private double totalProtein;
    private double totalCarbs;
    private double totalFats;

    private int xpEarned;

    private String notes;

    @ManyToOne
    @JsonIgnore
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // ===== Getters & Setters =====

    public Long getId() { return id; }

    public LocalDate getIntakeDate() { return intakeDate; }

    public void setId(Long id) { this.id = id; }

    public void setIntakeDate(LocalDate intakeDate) { this.intakeDate = intakeDate; }

    public List<String> getBreakfastFoods() { return breakfastFoods; }
    public void setBreakfastFoods(List<String> breakfastFoods) { this.breakfastFoods = breakfastFoods; }

    public List<Integer> getBreakfastQty() { return breakfastQty; }
    public void setBreakfastQty(List<Integer> breakfastQty) { this.breakfastQty = breakfastQty; }

    public List<String> getLunchFoods() { return lunchFoods; }
    public void setLunchFoods(List<String> lunchFoods) { this.lunchFoods = lunchFoods; }

    public List<Integer> getLunchQty() { return lunchQty; }
    public void setLunchQty(List<Integer> lunchQty) { this.lunchQty = lunchQty; }

    public List<String> getDinnerFoods() { return dinnerFoods; }
    public void setDinnerFoods(List<String> dinnerFoods) { this.dinnerFoods = dinnerFoods; }

    public List<Integer> getDinnerQty() { return dinnerQty; }
    public void setDinnerQty(List<Integer> dinnerQty) { this.dinnerQty = dinnerQty; }

    public List<String> getSnacksFoods() { return snacksFoods; }
    public void setSnacksFoods(List<String> snacksFoods) { this.snacksFoods = snacksFoods; }

    public List<Integer> getSnacksQty() { return snacksQty; }
    public void setSnacksQty(List<Integer> snacksQty) { this.snacksQty = snacksQty; }

    public double getTotalCalories() { return totalCalories; }
    public void setTotalCalories(double totalCalories) { this.totalCalories = totalCalories; }

    public double getTotalProtein() { return totalProtein; }
    public void setTotalProtein(double totalProtein) { this.totalProtein = totalProtein; }

    public double getTotalCarbs() { return totalCarbs; }
    public void setTotalCarbs(double totalCarbs) { this.totalCarbs = totalCarbs; }

    public double getTotalFats() { return totalFats; }
    public void setTotalFats(double totalFats) { this.totalFats = totalFats; }

    public int getXpEarned() { return xpEarned; }
    public void setXpEarned(int xpEarned) { this.xpEarned = xpEarned; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
}