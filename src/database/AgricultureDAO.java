
package database;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

//Data Access Object (DAO) approach

public class AgricultureDAO {

    // Save a farm and return its database ID
    public static int saveFarm(
            String name, String location, double area)
            throws SQLException {

        try (Connection connection = DatabaseManager.getConnection()) {

            String checkSQL =
                    "SELECT farm_id FROM farms " +
                    "WHERE farm_name = ? AND location = ?";

            try (PreparedStatement check =
                    connection.prepareStatement(checkSQL)) {

                check.setString(1, name);
                check.setString(2, location);

                try (ResultSet result = check.executeQuery()) {

                    if (result.next()) {

                        int id = result.getInt("farm_id");

                        String updateSQL =
                                "UPDATE farms SET total_area = ? " +
                                "WHERE farm_id = ?";

                        try (PreparedStatement update =
                                connection.prepareStatement(updateSQL)) {

                            update.setDouble(1, area);
                            update.setInt(2, id);
                            update.executeUpdate();
                        }

                        return id;
                    }
                }
            }

            String insertSQL =
                    "INSERT INTO farms " +
                    "(farm_name, location, total_area) VALUES (?, ?, ?)";

            try (PreparedStatement insert =
                    connection.prepareStatement(insertSQL)) {

                insert.setString(1, name);
                insert.setString(2, location);
                insert.setDouble(3, area);
                insert.executeUpdate();
            }

            return getLastInsertedId(connection);
        }
    }

    // Save a cultivation season and return its database ID
    public static int saveSeason(
            String type, int year, String start, String end)
            throws SQLException {

        try (Connection connection = DatabaseManager.getConnection()) {

            String checkSQL =
                    "SELECT season_id FROM seasons " +
                    "WHERE season_type = ? AND year = ? " +
                    "AND start_month = ? AND end_month = ?";

            try (PreparedStatement check =
                    connection.prepareStatement(checkSQL)) {

                check.setString(1, type);
                check.setInt(2, year);
                check.setString(3, start);
                check.setString(4, end);

                try (ResultSet result = check.executeQuery()) {

                    if (result.next()) {
                        return result.getInt("season_id");
                    }
                }
            }

            String insertSQL =
                    "INSERT INTO seasons " +
                    "(season_type, year, start_month, end_month) " +
                    "VALUES (?, ?, ?, ?)";

            try (PreparedStatement insert =
                    connection.prepareStatement(insertSQL)) {

                insert.setString(1, type);
                insert.setInt(2, year);
                insert.setString(3, start);
                insert.setString(4, end);
                insert.executeUpdate();
            }

            return getLastInsertedId(connection);
        }
    }

    // Save a crop and return its database ID
    public static int saveCrop(
            int farmId, int seasonId, String name,
            double area, double waterRequirement,
            double fertilizerRequirement)
            throws SQLException {

        try (Connection connection = DatabaseManager.getConnection()) {

            String checkSQL =
                    "SELECT crop_id FROM crops " +
                    "WHERE farm_id = ? AND season_id = ? " +
                    "AND crop_name = ?";

            try (PreparedStatement check =
                    connection.prepareStatement(checkSQL)) {

                check.setInt(1, farmId);
                check.setInt(2, seasonId);
                check.setString(3, name);

                try (ResultSet result = check.executeQuery()) {

                    if (result.next()) {

                        int id = result.getInt("crop_id");

                        String updateSQL =
                                "UPDATE crops SET cultivated_area = ?, " +
                                "water_requirement_per_acre = ?, " +
                                "fertilizer_requirement_per_acre = ? " +
                                "WHERE crop_id = ?";

                        try (PreparedStatement update =
                                connection.prepareStatement(updateSQL)) {

                            update.setDouble(1, area);
                            update.setDouble(2, waterRequirement);
                            update.setDouble(3, fertilizerRequirement);
                            update.setInt(4, id);
                            update.executeUpdate();
                        }

                        return id;
                    }
                }
            }

            String insertSQL =
                    "INSERT INTO crops " +
                    "(farm_id, season_id, crop_name, cultivated_area, " +
                    "water_requirement_per_acre, " +
                    "fertilizer_requirement_per_acre) " +
                    "VALUES (?, ?, ?, ?, ?, ?)";

            try (PreparedStatement insert =
                    connection.prepareStatement(insertSQL)) {

                insert.setInt(1, farmId);
                insert.setInt(2, seasonId);
                insert.setString(3, name);
                insert.setDouble(4, area);
                insert.setDouble(5, waterRequirement);
                insert.setDouble(6, fertilizerRequirement);

                insert.executeUpdate();
            }

            return getLastInsertedId(connection);
        }
    }

    // Save actual water and fertilizer consumption
    public static void saveResourceUsage(
            int cropId, double water, double fertilizer)
            throws SQLException {

        try (Connection connection = DatabaseManager.getConnection()) {

            connection.setAutoCommit(false);

            try {

                // Replace the previous resource records for this crop
                String deleteSQL =
                        "DELETE FROM resource_usage WHERE crop_id = ?";

                try (PreparedStatement delete =
                        connection.prepareStatement(deleteSQL)) {

                    delete.setInt(1, cropId);
                    delete.executeUpdate();
                }

                // Update total resource consumption in crops table
                String updateSQL =
                        "UPDATE crops SET actual_water_used = ?, " +
                        "actual_fertilizer_used = ? WHERE crop_id = ?";

                try (PreparedStatement update =
                        connection.prepareStatement(updateSQL)) {

                    update.setDouble(1, water);
                    update.setDouble(2, fertilizer);
                    update.setInt(3, cropId);
                    update.executeUpdate();
                }

                // Insert water usage record
                insertResourceRecord(
                        connection, cropId, "WATER", water
                );

                // Insert fertilizer usage record
                insertResourceRecord(
                        connection, cropId, "FERTILIZER", fertilizer
                );

                connection.commit();

            } catch (SQLException e) {

                connection.rollback();
                throw e;

            } finally {

                connection.setAutoCommit(true);
            }
        }
    }

    // Helper method to insert an individual resource record
    private static void insertResourceRecord(
            Connection connection, int cropId,
            String type, double amount) throws SQLException {

        String sql =
                "INSERT INTO resource_usage " +
                "(crop_id, resource_type, amount) VALUES (?, ?, ?)";

        try (PreparedStatement statement =
                connection.prepareStatement(sql)) {

            statement.setInt(1, cropId);
            statement.setString(2, type);
            statement.setDouble(3, amount);
            statement.executeUpdate();
        }
    }

    // Update crop growth stage and harvest quantity
    public static void updateCropProgress(
            int cropId, String growthStage, double harvest)
            throws SQLException {

        String sql =
                "UPDATE crops SET growth_stage = ?, " +
                "harvest_quantity = ? WHERE crop_id = ?";

        try (Connection connection = DatabaseManager.getConnection();
             PreparedStatement statement =
                     connection.prepareStatement(sql)) {

            statement.setString(1, growthStage);
            statement.setDouble(2, harvest);
            statement.setInt(3, cropId);

            statement.executeUpdate();
        }
    }

    // Display saved farm and crop records
    public static void displaySavedRecords() throws SQLException {

        String sql =
                "SELECT f.farm_name, c.crop_name, " +
                "s.season_type, s.year, " +
                "c.actual_water_used, c.actual_fertilizer_used, " +
                "c.growth_stage, c.harvest_quantity " +
                "FROM crops c " +
                "JOIN farms f ON c.farm_id = f.farm_id " +
                "JOIN seasons s ON c.season_id = s.season_id " +
                "ORDER BY f.farm_id, c.crop_id";

        try (Connection connection = DatabaseManager.getConnection();
             Statement statement = connection.createStatement();
             ResultSet result = statement.executeQuery(sql)) {

            System.out.println("\nRECORDS RETRIEVED FROM SQLITE");
            System.out.println("----------------------------------------");

            while (result.next()) {

                System.out.println("Farm: "
                        + result.getString("farm_name"));

                System.out.println("Crop: "
                        + result.getString("crop_name"));

                System.out.println("Season: "
                        + result.getString("season_type")
                        + " " + result.getInt("year"));

                System.out.println("Water Used: "
                        + result.getDouble("actual_water_used"));

                System.out.println("Fertilizer Used: "
                        + result.getDouble("actual_fertilizer_used"));

                System.out.println("Growth Stage: "
                        + result.getString("growth_stage"));

                System.out.println("Harvest: "
                        + result.getDouble("harvest_quantity") + " kg");

                System.out.println("----------------------------------------");
            }
        }
    }

    // Retrieve the ID generated by the last INSERT
    private static int getLastInsertedId(Connection connection)
            throws SQLException {

        try (Statement statement = connection.createStatement();
             ResultSet result =
                     statement.executeQuery("SELECT last_insert_rowid()")) {

            if (result.next()) {
                return result.getInt(1);
            }
        }

        throw new SQLException("Could not retrieve the inserted record ID.");
    }
}
