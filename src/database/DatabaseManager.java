
package database;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;
import java.nio.file.Paths;

public class DatabaseManager {

    // SQLite database connection URL
    private static final String URL = "jdbc:sqlite:agriculture.db";

    // Establish database connection
    public static Connection getConnection() throws SQLException {

        try {

            Class.forName("org.sqlite.JDBC");

        } catch (ClassNotFoundException e) {

            throw new SQLException(
                    "SQLite JDBC driver could not be loaded.", e
            );
        }

        Connection connection = DriverManager.getConnection(URL);

        // Enable foreign key constraints
        try (Statement statement = connection.createStatement()) {

            statement.execute("PRAGMA foreign_keys = ON");

        } catch (SQLException e) {

            connection.close();
            throw e;
        }

        return connection;
    }

    // Test database connectivity
    public static void testConnection() {

        try (Connection connection = getConnection()) {

            System.out.println("Database connected successfully!");

            System.out.println("Database location: "
                    + Paths.get("agriculture.db").toAbsolutePath());

        } catch (SQLException e) {

            System.out.println("Database connection failed: "
                    + e.getMessage());
        }
    }

    // Create all required database tables
    public static void initializeDatabase() {

        String createFarmsTable =
                "CREATE TABLE IF NOT EXISTS farms (" +
                "farm_id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "farm_name TEXT NOT NULL, " +
                "location TEXT NOT NULL, " +
                "total_area REAL NOT NULL CHECK(total_area > 0)" +
                ")";

        String createSeasonsTable =
                "CREATE TABLE IF NOT EXISTS seasons (" +
                "season_id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "season_type TEXT NOT NULL, " +
                "year INTEGER NOT NULL, " +
                "start_month TEXT NOT NULL, " +
                "end_month TEXT NOT NULL" +
                ")";

        String createCropsTable =
                "CREATE TABLE IF NOT EXISTS crops (" +
                "crop_id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "farm_id INTEGER NOT NULL, " +
                "season_id INTEGER, " +
                "crop_name TEXT NOT NULL, " +
                "cultivated_area REAL NOT NULL CHECK(cultivated_area > 0), " +
                "water_requirement_per_acre REAL NOT NULL, " +
                "fertilizer_requirement_per_acre REAL NOT NULL, " +
                "actual_water_used REAL DEFAULT 0, " +
                "actual_fertilizer_used REAL DEFAULT 0, " +
                "growth_stage TEXT DEFAULT 'NOT_STARTED', " +
                "harvest_quantity REAL DEFAULT 0, " +
                "FOREIGN KEY(farm_id) REFERENCES farms(farm_id), " +
                "FOREIGN KEY(season_id) REFERENCES seasons(season_id)" +
                ")";

        String createResourceUsageTable =
                "CREATE TABLE IF NOT EXISTS resource_usage (" +
                "record_id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "crop_id INTEGER NOT NULL, " +
                "resource_type TEXT NOT NULL " +
                "CHECK(resource_type IN ('WATER', 'FERTILIZER')), " +
                "amount REAL NOT NULL CHECK(amount > 0), " +
                "recorded_at TEXT DEFAULT CURRENT_TIMESTAMP, " +
                "FOREIGN KEY(crop_id) REFERENCES crops(crop_id) " +
                "ON DELETE CASCADE" +
                ")";

        try (Connection connection = getConnection();
             Statement statement = connection.createStatement()) {

            statement.execute(createFarmsTable);
            statement.execute(createSeasonsTable);
            statement.execute(createCropsTable);
            statement.execute(createResourceUsageTable);

            System.out.println("Database tables created successfully!");

        } catch (SQLException e) {

            System.out.println("Database initialization failed: "
                    + e.getMessage());
        }
    }
}
