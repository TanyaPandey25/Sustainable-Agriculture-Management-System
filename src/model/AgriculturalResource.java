
package model;

public abstract class AgriculturalResource {

    // Every agricultural resource must calculate its requirements
    public abstract double calculateWaterRequirement();

    public abstract double calculateFertilizerRequirement();

    // Common resource comparison
    public void displayResourceStatus(
            double actualWater, double actualFertilizer) {

        System.out.println("Water requirement: "
                + calculateWaterRequirement() + " litres");

        System.out.println("Actual water used: "
                + actualWater + " litres");

        System.out.println("Fertilizer requirement: "
                + calculateFertilizerRequirement() + " kg");

        System.out.println("Actual fertilizer used: "
                + actualFertilizer + " kg");
    }
}
