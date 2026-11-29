
package model;

public class Crop extends AgriculturalResource implements ResourceTrackable {

    // Crop attributes
    private String cropName;
    private double cultivatedArea;

    // Standard resource requirements per acre
    private double waterRequirementPerAcre;
    private double fertilizerRequirementPerAcre;

    // Actual resource consumption
    private double actualWaterUsed;
    private double actualFertilizerUsed;

    // Crop growth and harvest tracking
    private GrowthStage growthStage;
    private double harvestQuantity;

    // Associated cultivation season
    private Season season;

    // Constructor
    public Crop(String cropName, double cultivatedArea,
                double waterRequirementPerAcre,
                double fertilizerRequirementPerAcre) {

        this.cropName = cropName;
        this.cultivatedArea = cultivatedArea;
        this.waterRequirementPerAcre = waterRequirementPerAcre;
        this.fertilizerRequirementPerAcre = fertilizerRequirementPerAcre;

        actualWaterUsed = 0;
        actualFertilizerUsed = 0;
        growthStage = GrowthStage.NOT_STARTED;
        harvestQuantity = 0;
    }

    // Get crop name
    public String getCropName() {

        return cropName;
    }

    // Calculate required water
    @Override
    public double calculateWaterRequirement() {

        return cultivatedArea * waterRequirementPerAcre;
    }

    // Calculate required fertilizer
    @Override
    public double calculateFertilizerRequirement() {

        return cultivatedArea * fertilizerRequirementPerAcre;
    }

    // Record irrigation
    @Override
    public void recordIrrigation(double waterAmount)
            throws InvalidResourceException {

        if (waterAmount <= 0) {

            throw new InvalidResourceException(
                    "Water amount must be greater than zero."
            );
        }

        actualWaterUsed += waterAmount;

        System.out.println("Irrigation recorded successfully.");
    }

    // Record fertilizer usage
    @Override
    public void recordFertilizer(double fertilizerAmount)
            throws InvalidResourceException {

        if (fertilizerAmount <= 0) {

            throw new InvalidResourceException(
                    "Fertilizer amount must be greater than zero."
            );
        }

        actualFertilizerUsed += fertilizerAmount;

        System.out.println("Fertilizer usage recorded successfully.");
    }

    // Display resource consumption report
    @Override
    public void displayResourceReport() {

        System.out.println("\nCrop: " + cropName);

        displayResourceStatus(actualWaterUsed, actualFertilizerUsed);
    }

    // Compare actual consumption with required resources
    public void generateResourceAnalysis() {

        System.out.println("\nRESOURCE ANALYSIS FOR " + cropName.toUpperCase());
        System.out.println("----------------------------------------");

        // Water analysis
        double requiredWater = calculateWaterRequirement();

        double waterDifference = actualWaterUsed - requiredWater;

        System.out.println("WATER ANALYSIS");

        if (waterDifference > 0) {

            System.out.printf("Excess water used: %.2f litres%n",
                    waterDifference);

            System.out.println(
                    "Recommendation: Review irrigation scheduling and check for water wastage."
            );

        } else if (waterDifference < 0) {

            System.out.printf("Water used below requirement: %.2f litres%n",
                    Math.abs(waterDifference));

            System.out.println(
                    "Recommendation: Verify crop growth and soil moisture before making irrigation changes."
            );

        } else {

            System.out.println("Water usage matches the calculated requirement.");
        }

        // Fertilizer analysis
        double requiredFertilizer = calculateFertilizerRequirement();

        double fertilizerDifference =
                actualFertilizerUsed - requiredFertilizer;

        System.out.println("\nFERTILIZER ANALYSIS");

        if (fertilizerDifference > 0) {

            System.out.printf("Excess fertilizer used: %.2f kg%n",
                    fertilizerDifference);

            System.out.println(
                    "Recommendation: Review fertilizer application and soil nutrient requirements."
            );

        } else if (fertilizerDifference < 0) {

            System.out.printf("Fertilizer used below requirement: %.2f kg%n",
                    Math.abs(fertilizerDifference));

            System.out.println(
                    "Recommendation: Check soil nutrients and crop health before adjusting fertilizer."
            );

        } else {

            System.out.println("Fertilizer usage matches the calculated requirement.");
        }
    }

    // Update crop growth stage using enum
    public void updateGrowthStage(GrowthStage stage) {

        if (stage == null) {

            System.out.println("Invalid growth stage.");

        } else {

            growthStage = stage;
            System.out.println("Crop growth stage updated successfully.");
        }
    }

    // Record harvested quantity
    public void recordHarvest(double quantity) {

        if (quantity <= 0) {

            System.out.println("Invalid harvest quantity.");

        } else {

            harvestQuantity += quantity;
            System.out.println("Harvest recorded successfully.");
        }
    }

    // Display crop progress
    public void displayCropProgress() {

        System.out.println("\nCROP PROGRESS REPORT");
        System.out.println("----------------------------------------");

        System.out.println("Crop Name: " + cropName);
        System.out.println("Growth Stage: " + growthStage);

        System.out.println("Total Harvest: "
                + harvestQuantity + " kg");
    }

    // Assign a cultivation season to the crop
    public void setSeason(Season season) {

        this.season = season;

        System.out.println("Season assigned to " + cropName + ".");
    }

    // Generate seasonal resource utilization report
    public void displaySeasonalReport() {

        if (season == null) {

            System.out.println("No season assigned to " + cropName + ".");
            return;
        }

        System.out.println("\nCROP: " + cropName);
        System.out.println("Season: " + season.getSeasonType());
        System.out.println("Year: " + season.getYear());
        System.out.println("Duration: " + season.getDuration());

        System.out.println("----------------------------------------");

        System.out.println("RESOURCE UTILIZATION");

        System.out.println("Water Required: "
                + calculateWaterRequirement() + " litres");

        System.out.println("Water Used: "
                + actualWaterUsed + " litres");

        System.out.println("Fertilizer Required: "
                + calculateFertilizerRequirement() + " kg");

        System.out.println("Fertilizer Used: "
                + actualFertilizerUsed + " kg");

        System.out.println("Total Harvest: "
                + harvestQuantity + " kg");
    }

    // Calculate water usage percentage
    @Override
    public double getWaterUsagePercentage() {

        if (calculateWaterRequirement() == 0) {
            return 0;
        }

        return (actualWaterUsed / calculateWaterRequirement()) * 100;
    }

    // Calculate fertilizer usage percentage
    @Override
    public double getFertilizerUsagePercentage() {

        if (calculateFertilizerRequirement() == 0) {
            return 0;
        }

        return (actualFertilizerUsed /
                calculateFertilizerRequirement()) * 100;
    }

    // Get cultivated area
    public double getCultivatedArea() {

        return cultivatedArea;
    }

    // Get water requirement per acre
    public double getWaterRequirementPerAcre() {

        return waterRequirementPerAcre;
    }

    // Get fertilizer requirement per acre
    public double getFertilizerRequirementPerAcre() {

        return fertilizerRequirementPerAcre;
    }

    // Get actual water used
    public double getActualWaterUsed() {

        return actualWaterUsed;
    }

    // Get actual fertilizer used
    public double getActualFertilizerUsed() {

        return actualFertilizerUsed;
    }

    // Get current growth stage
    public GrowthStage getGrowthStage() {

        return growthStage;
    }

    // Get total harvest quantity
    public double getHarvestQuantity() {

        return harvestQuantity;
    }

    // Get assigned season
    public Season getSeason() {

        return season;
    }
}
