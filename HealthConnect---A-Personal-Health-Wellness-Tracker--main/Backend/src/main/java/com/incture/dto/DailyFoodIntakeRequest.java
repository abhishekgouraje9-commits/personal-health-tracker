package com.incture.dto;

import java.time.LocalDate;
import java.util.List;

public class DailyFoodIntakeRequest {

    private LocalDate intakeDate;

    // 🍳 Breakfast
    private List<String> breakfastFoods;
    private List<Integer> breakfastQty;

    // 🍛 Lunch
    private List<String> lunchFoods;
    private List<Integer> lunchQty;

    // 🌙 Dinner
    private List<String> dinnerFoods;
    private List<Integer> dinnerQty;

    // 🍎 Snacks
    private List<String> snacksFoods;
    private List<Integer> snacksQty;

    private String notes;

    // ================= Getters & Setters =================

    public LocalDate getIntakeDate() {
        return intakeDate;
    }

    public void setIntakeDate(LocalDate intakeDate) {
        this.intakeDate = intakeDate;
    }

    public List<String> getBreakfastFoods() {
        return breakfastFoods;
    }

    public void setBreakfastFoods(List<String> breakfastFoods) {
        this.breakfastFoods = breakfastFoods;
    }

    public List<Integer> getBreakfastQty() {
        return breakfastQty;
    }

    public void setBreakfastQty(List<Integer> breakfastQty) {
        this.breakfastQty = breakfastQty;
    }

    public List<String> getLunchFoods() {
        return lunchFoods;
    }

    public void setLunchFoods(List<String> lunchFoods) {
        this.lunchFoods = lunchFoods;
    }

    public List<Integer> getLunchQty() {
        return lunchQty;
    }

    public void setLunchQty(List<Integer> lunchQty) {
        this.lunchQty = lunchQty;
    }

    public List<String> getDinnerFoods() {
        return dinnerFoods;
    }

    public void setDinnerFoods(List<String> dinnerFoods) {
        this.dinnerFoods = dinnerFoods;
    }

    public List<Integer> getDinnerQty() {
        return dinnerQty;
    }

    public void setDinnerQty(List<Integer> dinnerQty) {
        this.dinnerQty = dinnerQty;
    }

    public List<String> getSnacksFoods() {
        return snacksFoods;
    }

    public void setSnacksFoods(List<String> snacksFoods) {
        this.snacksFoods = snacksFoods;
    }

    public List<Integer> getSnacksQty() {
        return snacksQty;
    }

    public void setSnacksQty(List<Integer> snacksQty) {
        this.snacksQty = snacksQty;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    // ================= toString =================

    @Override
    public String toString() {
        return "DailyFoodIntakeRequest{" +
                "intakeDate=" + intakeDate +
                ", breakfastFoods=" + breakfastFoods +
                ", breakfastQty=" + breakfastQty +
                ", lunchFoods=" + lunchFoods +
                ", lunchQty=" + lunchQty +
                ", dinnerFoods=" + dinnerFoods +
                ", dinnerQty=" + dinnerQty +
                ", snacksFoods=" + snacksFoods +
                ", snacksQty=" + snacksQty +
                ", notes='" + notes + '\'' +
                '}';
    }
}