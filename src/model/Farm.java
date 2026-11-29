
package model;

import java.util.ArrayList;

public class Farm {

    private String farmName;
    private String location;
    private double totalArea;

    // Stores crops cultivated on this farm
    private ArrayList<Crop> crops;

    // Constructor
    public Farm(String farmName, String location, double totalArea) {

        this.farmName = farmName;
        this.location = location;
        this.totalArea = totalArea;

        crops = new ArrayList<>();
    }

    // Method 1: Add a crop to the farm
    public void addCrop(Crop crop) {

        crops.add(crop);
    }

    // Method 2: Add a crop and assign its season
    public void addCrop(Crop crop, Season season) {

        crop.setSeason(season);
        crops.add(crop);
    }

    // Display farm details
    public void displayFarmDetails() {

        System.out.println("Farm Name: " + farmName);
        System.out.println("Location: " + location);
        System.out.println("Total Area: " + totalArea + " acres");

        System.out.println("Cultivated Crops:");

        if (crops.isEmpty()) {

            System.out.println("No crops registered.");

        } else {

            for (Crop crop : crops) {

                System.out.println("- " + crop.getCropName());
            }
        }
    }

    // Display seasonal reports for all crops on this farm
    public void displayFarmSeasonalReport() {

        System.out.println("\nFARM: " + farmName);
        System.out.println("========================================");

        if (crops.isEmpty()) {

            System.out.println("No crops available for reporting.");
            return;
        }

        for (Crop crop : crops) {

            crop.displaySeasonalReport();
        }
    }
    // Get farm name
    public String getFarmName() {
        return farmName;
    }

    // Get farm location
    public String getLocation() {
        return location;
    }

    // Get total farm area
    public double getTotalArea() {
        return totalArea;
    }
}
