
import model.Farm;
import model.Crop;
import model.Season;
import model.GrowthStage;
import model.InvalidResourceException;
import model.SeasonType;

import database.DatabaseManager;
import database.AgricultureDAO;

import java.sql.SQLException;

public class App {

    public static void main(String[] args) {

        // Test SQLite database connection
        DatabaseManager.testConnection();

        // Create database tables
        DatabaseManager.initializeDatabase();

        System.out.println("========================================");
        System.out.println("   SUSTAINABLE AGRICULTURE SYSTEM");
        System.out.println("========================================");

        // Create farms
        Farm farm1 = new Farm("Green Valley Farm", "Bengaluru", 5.0);
        Farm farm2 = new Farm("Sunrise Farm", "Mysuru", 8.0);
        Farm farm3 = new Farm("Green Fields", "Mandya", 6.0);

        // Create crops
        Crop crop1 = new Crop("Tomato", 2.0, 2500000, 120);
        Crop crop2 = new Crop("Rice", 3.0, 4000000, 150);

        // Create cultivation seasons
        Season season1 = new Season(
                SeasonType.KHARIF, 2026, "June", "October"
        );

        Season season2 = new Season(
                SeasonType.RABI, 2026, "November", "March"
        );

        // Register crops and assign their cultivation seasons
        farm1.addCrop(crop1, season2);
        farm2.addCrop(crop2, season1);

        // Record actual resource consumption
        try {

            crop1.recordIrrigation(4200000);
            crop1.recordFertilizer(220);

            crop2.recordIrrigation(13000000);
            crop2.recordFertilizer(430);

        } catch (InvalidResourceException e) {

            System.out.println("Resource Error: " + e.getMessage());
        }

        // Update crop growth stages
        crop1.updateGrowthStage(GrowthStage.FLOWERING);
        crop2.updateGrowthStage(GrowthStage.MATURITY);

        // Record harvest
        crop1.recordHarvest(1200);
        crop2.recordHarvest(3500);

        // Save application data into SQLite database
        System.out.println("\nSAVING DATA TO DATABASE");
        System.out.println("----------------------------------------");

        try {

            // Save farms
            int farmId1 = AgricultureDAO.saveFarm(
                    farm1.getFarmName(),
                    farm1.getLocation(),
                    farm1.getTotalArea()
            );

            int farmId2 = AgricultureDAO.saveFarm(
                    farm2.getFarmName(),
                    farm2.getLocation(),
                    farm2.getTotalArea()
            );

            int farmId3 = AgricultureDAO.saveFarm(
                    farm3.getFarmName(),
                    farm3.getLocation(),
                    farm3.getTotalArea()
            );

            System.out.println("Farm records saved successfully.");

            // Save cultivation seasons
            int seasonId1 = AgricultureDAO.saveSeason(
                    season1.getSeasonType().name(),
                    season1.getYear(),
                    season1.getStartMonth(),
                    season1.getEndMonth()
            );

            int seasonId2 = AgricultureDAO.saveSeason(
                    season2.getSeasonType().name(),
                    season2.getYear(),
                    season2.getStartMonth(),
                    season2.getEndMonth()
            );

            System.out.println("Season records saved successfully.");

            // Save crops with their farm and season associations
            int cropId1 = AgricultureDAO.saveCrop(
                    farmId1,
                    seasonId2,
                    crop1.getCropName(),
                    crop1.getCultivatedArea(),
                    crop1.getWaterRequirementPerAcre(),
                    crop1.getFertilizerRequirementPerAcre()
            );

            int cropId2 = AgricultureDAO.saveCrop(
                    farmId2,
                    seasonId1,
                    crop2.getCropName(),
                    crop2.getCultivatedArea(),
                    crop2.getWaterRequirementPerAcre(),
                    crop2.getFertilizerRequirementPerAcre()
            );

            System.out.println("Crop records saved successfully.");

            // Save actual irrigation and fertilizer consumption
            AgricultureDAO.saveResourceUsage(
                    cropId1,
                    crop1.getActualWaterUsed(),
                    crop1.getActualFertilizerUsed()
            );

            AgricultureDAO.saveResourceUsage(
                    cropId2,
                    crop2.getActualWaterUsed(),
                    crop2.getActualFertilizerUsed()
            );

            System.out.println("Resource usage records saved successfully.");

            // Save crop growth stages and harvest quantities
            AgricultureDAO.updateCropProgress(
                    cropId1,
                    crop1.getGrowthStage().name(),
                    crop1.getHarvestQuantity()
            );

            AgricultureDAO.updateCropProgress(
                    cropId2,
                    crop2.getGrowthStage().name(),
                    crop2.getHarvestQuantity()
            );

            System.out.println("Crop progress records saved successfully.");

            System.out.println("\nAll application data saved to SQLite!");

            // Retrieve and display saved database records
            AgricultureDAO.displaySavedRecords();

        } catch (SQLException e) {

            System.out.println("Database operation failed: "
                    + e.getMessage());

            e.printStackTrace();
        }

        // Display registered farms
        System.out.println("\nREGISTERED FARMS");
        System.out.println("----------------------------------------");

        farm1.displayFarmDetails();
        System.out.println();

        farm2.displayFarmDetails();
        System.out.println();

        farm3.displayFarmDetails();

        // Display seasonal resource utilization reports
        System.out.println("\nSEASONAL RESOURCE UTILIZATION REPORT");
        System.out.println("========================================");

        farm1.displayFarmSeasonalReport();
        farm2.displayFarmSeasonalReport();
        farm3.displayFarmSeasonalReport();

        // Compare resource consumption across crops
        System.out.println("\nCROP RESOURCE COMPARISON");
        System.out.println("========================================");

        // Store crops in a fixed-size array
        Crop[] cropArray = {crop1, crop2};

        System.out.printf("%-12s %-20s %-20s%n",
                "Crop", "Water Usage (%)", "Fertilizer Usage (%)");

        System.out.println("----------------------------------------");

        // Process each crop using an enhanced for loop
        for (Crop crop : cropArray) {

            System.out.printf("%-12s %-20.2f %-20.2f%n",
                    crop.getCropName(),
                    crop.getWaterUsagePercentage(),
                    crop.getFertilizerUsagePercentage());
        }
    }
}
