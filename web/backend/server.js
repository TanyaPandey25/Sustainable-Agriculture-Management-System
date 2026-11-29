
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// CONNECT TO THE EXISTING JAVA PROJECT DATABASE
const databasePath = path.resolve(__dirname, "../../agriculture.db");

if (!fs.existsSync(databasePath)) {
    console.error("Database file not found:", databasePath);
    process.exit(1);
}

const db = new Database(databasePath);

db.pragma("foreign_keys = ON");
db.pragma("busy_timeout = 5000");

// RESOURCE USAGE TABLE
// Use the same structure as the Java application:
// crop_id, resource_type, amount.
//
// If an older web-specific table exists, migrate its
// water_used and fertilizer_used values into this structure.

function ensureResourceUsageSchema() {
    const existingTable = db.prepare(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
        AND name = 'resource_usage'
    `).get();

    if (!existingTable) {
        db.exec(`
            CREATE TABLE resource_usage (
                usage_id INTEGER PRIMARY KEY AUTOINCREMENT,
                crop_id INTEGER NOT NULL,
                resource_type TEXT NOT NULL,
                amount REAL NOT NULL DEFAULT 0,
                FOREIGN KEY (crop_id) REFERENCES crops(crop_id)
                    ON DELETE CASCADE
            )
        `);

        console.log("Resource usage table created.");
        return;
    }

    const columns = db.prepare(`
        PRAGMA table_info(resource_usage)
    `).all().map((column) => column.name);

    // The Java-compatible structure already exists.
    if (
        columns.includes("crop_id") &&
        columns.includes("resource_type") &&
        columns.includes("amount")
    ) {
        console.log("Using existing Java-compatible resource usage table.");
        return;
    }

    // Migrate the previous web-specific structure if present.
    if (
        columns.includes("crop_id") &&
        columns.includes("water_used") &&
        columns.includes("fertilizer_used")
    ) {
        const migrate = db.transaction(() => {
            db.exec(`
                ALTER TABLE resource_usage
                RENAME TO resource_usage_legacy
            `);

            db.exec(`
                CREATE TABLE resource_usage (
                    usage_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    crop_id INTEGER NOT NULL,
                    resource_type TEXT NOT NULL,
                    amount REAL NOT NULL DEFAULT 0,
                    FOREIGN KEY (crop_id) REFERENCES crops(crop_id)
                        ON DELETE CASCADE
                )
            `);

            db.exec(`
                INSERT INTO resource_usage (
                    crop_id,
                    resource_type,
                    amount
                )
                SELECT crop_id, 'WATER', water_used
                FROM resource_usage_legacy
            `);

            db.exec(`
                INSERT INTO resource_usage (
                    crop_id,
                    resource_type,
                    amount
                )
                SELECT crop_id, 'FERTILIZER', fertilizer_used
                FROM resource_usage_legacy
            `);

            db.exec(`
                DROP TABLE resource_usage_legacy
            `);
        });

        migrate();

        console.log("Previous resource usage table migrated successfully.");
        return;
    }

    throw new Error(
        "The resource_usage table has an unsupported structure. " +
        "Database migration was stopped to protect existing records."
    );
}

ensureResourceUsageSchema();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// HEALTH CHECK
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Fieldnote backend is running.",
        database: "Connected"
    });
});

// DATABASE STATUS
app.get("/api/database-status", (req, res) => {
    try {
        const tables = db.prepare(`
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
            AND name NOT LIKE 'sqlite_%'
            ORDER BY name
        `).all();

        res.json({
            success: true,
            databasePath,
            tables
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Could not inspect the database."
        });
    }
});

// DASHBOARD
app.get("/api/dashboard", (req, res) => {
    try {
        const metrics = db.prepare(`
            SELECT
                COUNT(DISTINCT f.farm_id) AS totalFarms,
                COUNT(c.crop_id) AS totalCrops,

                COALESCE(SUM(
                    c.water_requirement_per_acre * c.cultivated_area
                ), 0) AS requiredWater,

                COALESCE(SUM(c.actual_water_used), 0) AS actualWater,

                COALESCE(SUM(
                    c.fertilizer_requirement_per_acre * c.cultivated_area
                ), 0) AS requiredFertilizer,

                COALESCE(SUM(c.actual_fertilizer_used), 0)
                    AS actualFertilizer,

                COALESCE(SUM(c.harvest_quantity), 0) AS totalHarvest

            FROM farms f
            LEFT JOIN crops c ON f.farm_id = c.farm_id
        `).get();

        const cropPerformance = db.prepare(`
            SELECT
                c.crop_id,
                c.crop_name,
                c.cultivated_area,

                c.water_requirement_per_acre * c.cultivated_area
                    AS required_water,

                c.actual_water_used,

                c.fertilizer_requirement_per_acre * c.cultivated_area
                    AS required_fertilizer,

                c.actual_fertilizer_used,
                c.growth_stage,
                c.harvest_quantity,

                f.farm_name,
                s.season_type,
                s.year

            FROM crops c
            JOIN farms f ON c.farm_id = f.farm_id
            LEFT JOIN seasons s ON c.season_id = s.season_id
            ORDER BY c.crop_id
        `).all();

        const seasonalOverview = db.prepare(`
            SELECT
                s.season_id,
                s.season_type,
                s.year,
                s.start_month,
                s.end_month,

                COUNT(c.crop_id) AS crop_count,

                COALESCE(SUM(c.cultivated_area), 0) AS total_area,

                COALESCE(SUM(
                    c.water_requirement_per_acre * c.cultivated_area
                ), 0) AS required_water,

                COALESCE(SUM(c.actual_water_used), 0) AS actual_water,

                COALESCE(SUM(
                    c.fertilizer_requirement_per_acre * c.cultivated_area
                ), 0) AS required_fertilizer,

                COALESCE(SUM(c.actual_fertilizer_used), 0)
                    AS actual_fertilizer

            FROM seasons s
            LEFT JOIN crops c ON s.season_id = c.season_id
            GROUP BY s.season_id
            ORDER BY s.year DESC, s.season_id
        `).all();

        res.json({
            success: true,
            metrics,
            cropPerformance,
            seasonalOverview
        });

    } catch (error) {
        console.error("Dashboard API error:", error);

        res.status(500).json({
            success: false,
            message: "Could not load dashboard data."
        });
    }
});

// GET FARMS
app.get("/api/farms", (req, res) => {
    try {
        const farms = db.prepare(`
            SELECT
                f.farm_id,
                f.farm_name,
                f.location,
                f.total_area,

                COUNT(c.crop_id) AS crop_count,

                COALESCE(SUM(c.cultivated_area), 0)
                    AS cultivated_area

            FROM farms f
            LEFT JOIN crops c ON f.farm_id = c.farm_id
            GROUP BY f.farm_id
            ORDER BY f.farm_id
        `).all();

        res.json({
            success: true,
            count: farms.length,
            farms
        });

    } catch (error) {
        console.error("Farms API error:", error);

        res.status(500).json({
            success: false,
            message: "Could not retrieve farms."
        });
    }
});

// GET CROPS
app.get("/api/crops", (req, res) => {
    try {
        const crops = db.prepare(`
            SELECT
                c.crop_id,
                c.crop_name,
                c.cultivated_area,
                c.water_requirement_per_acre,
                c.fertilizer_requirement_per_acre,
                c.actual_water_used,
                c.actual_fertilizer_used,
                c.growth_stage,
                c.harvest_quantity,

                f.farm_id,
                f.farm_name,

                s.season_id,
                s.season_type,
                s.year

            FROM crops c
            JOIN farms f ON c.farm_id = f.farm_id
            LEFT JOIN seasons s ON c.season_id = s.season_id
            ORDER BY c.crop_id
        `).all();

        res.json({
            success: true,
            count: crops.length,
            crops
        });

    } catch (error) {
        console.error("Crops API error:", error);

        res.status(500).json({
            success: false,
            message: "Could not retrieve crops."
        });
    }
});

// GET SEASONS
app.get("/api/seasons", (req, res) => {
    try {
        const seasons = db.prepare(`
            SELECT
                s.season_id,
                s.season_type,
                s.year,
                s.start_month,
                s.end_month,

                COUNT(c.crop_id) AS crop_count

            FROM seasons s
            LEFT JOIN crops c ON s.season_id = c.season_id
            GROUP BY s.season_id
            ORDER BY s.year DESC, s.season_id
        `).all();

        res.json({
            success: true,
            count: seasons.length,
            seasons
        });

    } catch (error) {
        console.error("Seasons API error:", error);

        res.status(500).json({
            success: false,
            message: "Could not retrieve seasons."
        });
    }
});

// ADD FARM
app.post("/api/farms", (req, res) => {
    try {
        const { farm_name, location, total_area } = req.body;

        const name = String(farm_name || "").trim();
        const farmLocation = String(location || "").trim();
        const area = Number(total_area);

        if (
            !name ||
            !farmLocation ||
            !Number.isFinite(area) ||
            area <= 0
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Enter a farm name, location and a valid area greater than zero."
            });
        }

        const existing = db.prepare(`
            SELECT farm_id
            FROM farms
            WHERE LOWER(farm_name) = LOWER(?)
            AND LOWER(location) = LOWER(?)
        `).get(name, farmLocation);

        if (existing) {
            return res.status(409).json({
                success: false,
                message:
                    "A farm with this name and location already exists."
            });
        }

        const result = db.prepare(`
            INSERT INTO farms (
                farm_name,
                location,
                total_area
            )
            VALUES (?, ?, ?)
        `).run(name, farmLocation, area);

        const farm = db.prepare(`
            SELECT farm_id, farm_name, location, total_area
            FROM farms
            WHERE farm_id = ?
        `).get(result.lastInsertRowid);

        res.status(201).json({
            success: true,
            message: "Farm added successfully.",
            farm
        });

    } catch (error) {
        console.error("Add farm error:", error);

        res.status(500).json({
            success: false,
            message: "Could not add the farm."
        });
    }
});

// EDIT FARM
app.put("/api/farms/:id", (req, res) => {
    try {
        const farmId = Number(req.params.id);
        const { farm_name, location, total_area } = req.body;

        const name = String(farm_name || "").trim();
        const farmLocation = String(location || "").trim();
        const area = Number(total_area);

        if (
            !Number.isInteger(farmId) ||
            farmId <= 0 ||
            !name ||
            !farmLocation ||
            !Number.isFinite(area) ||
            area <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter valid farm details."
            });
        }

        const existing = db.prepare(`
            SELECT farm_id
            FROM farms
            WHERE farm_id = ?
        `).get(farmId);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Farm not found."
            });
        }

        const duplicate = db.prepare(`
            SELECT farm_id
            FROM farms
            WHERE LOWER(farm_name) = LOWER(?)
            AND LOWER(location) = LOWER(?)
            AND farm_id != ?
        `).get(name, farmLocation, farmId);

        if (duplicate) {
            return res.status(409).json({
                success: false,
                message:
                    "Another farm with this name and location already exists."
            });
        }

        db.prepare(`
            UPDATE farms
            SET farm_name = ?,
                location = ?,
                total_area = ?
            WHERE farm_id = ?
        `).run(name, farmLocation, area, farmId);

        const farm = db.prepare(`
            SELECT farm_id, farm_name, location, total_area
            FROM farms
            WHERE farm_id = ?
        `).get(farmId);

        res.json({
            success: true,
            message: "Farm updated successfully.",
            farm
        });

    } catch (error) {
        console.error("Update farm error:", error);

        res.status(500).json({
            success: false,
            message: "Could not update the farm."
        });
    }
});

// VALIDATE CROP INPUT
function validateCropInput(body) {
    const cropName = String(body.crop_name || "").trim();
    const farmId = Number(body.farm_id);
    const seasonId = Number(body.season_id);
    const area = Number(body.cultivated_area);
    const water = Number(body.water_requirement_per_acre);
    const fertilizer = Number(body.fertilizer_requirement_per_acre);

    if (
        !cropName ||
        !Number.isInteger(farmId) ||
        farmId <= 0 ||
        !Number.isInteger(seasonId) ||
        seasonId <= 0 ||
        !Number.isFinite(area) ||
        area <= 0 ||
        !Number.isFinite(water) ||
        water < 0 ||
        !Number.isFinite(fertilizer) ||
        fertilizer < 0
    ) {
        return {
            valid: false,
            message:
                "Enter a crop name, valid farm and season, positive cultivated area, and non-negative resource requirements."
        };
    }

    return {
        valid: true,
        values: {
            cropName,
            farmId,
            seasonId,
            area,
            water,
            fertilizer
        }
    };
}

// CHECK FARM, SEASON AND AVAILABLE LAND
function validateCropRelations(values, cropId = null) {
    const farm = db.prepare(`
        SELECT farm_id, total_area
        FROM farms
        WHERE farm_id = ?
    `).get(values.farmId);

    if (!farm) {
        return {
            valid: false,
            message: "Selected farm does not exist."
        };
    }

    const season = db.prepare(`
        SELECT season_id
        FROM seasons
        WHERE season_id = ?
    `).get(values.seasonId);

    if (!season) {
        return {
            valid: false,
            message: "Selected cultivation season does not exist."
        };
    }

    const usedArea = db.prepare(`
        SELECT COALESCE(SUM(cultivated_area), 0) AS area
        FROM crops
        WHERE farm_id = ?
        AND (? IS NULL OR crop_id != ?)
    `).get(values.farmId, cropId, cropId).area;

    if (usedArea + values.area > farm.total_area + 0.000001) {
        return {
            valid: false,
            message:
                `This farm has only ${(farm.total_area - usedArea).toFixed(2)} acres available.`
        };
    }

    return { valid: true };
}

// ADD CROP
app.post("/api/crops", (req, res) => {
    try {
        const validation = validateCropInput(req.body);

        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                message: validation.message
            });
        }

        const values = validation.values;
        const relationCheck = validateCropRelations(values);

        if (!relationCheck.valid) {
            return res.status(400).json({
                success: false,
                message: relationCheck.message
            });
        }

        const duplicate = db.prepare(`
            SELECT crop_id
            FROM crops
            WHERE farm_id = ?
            AND season_id = ?
            AND LOWER(crop_name) = LOWER(?)
        `).get(
            values.farmId,
            values.seasonId,
            values.cropName
        );

        if (duplicate) {
            return res.status(409).json({
                success: false,
                message:
                    "This crop is already registered for the selected farm and season."
            });
        }

        const result = db.prepare(`
            INSERT INTO crops (
                farm_id,
                season_id,
                crop_name,
                cultivated_area,
                water_requirement_per_acre,
                fertilizer_requirement_per_acre,
                actual_water_used,
                actual_fertilizer_used,
                growth_stage,
                harvest_quantity
            )
            VALUES (?, ?, ?, ?, ?, ?, 0, 0, 'NOT_STARTED', 0)
        `).run(
            values.farmId,
            values.seasonId,
            values.cropName,
            values.area,
            values.water,
            values.fertilizer
        );

        const crop = db.prepare(`
            SELECT
                c.*,
                f.farm_name,
                s.season_type,
                s.year
            FROM crops c
            JOIN farms f ON c.farm_id = f.farm_id
            JOIN seasons s ON c.season_id = s.season_id
            WHERE c.crop_id = ?
        `).get(result.lastInsertRowid);

        res.status(201).json({
            success: true,
            message: "Crop added successfully.",
            crop
        });

    } catch (error) {
        console.error("Add crop error:", error);

        res.status(500).json({
            success: false,
            message: "Could not add the crop."
        });
    }
});

// EDIT CROP DETAILS
app.put("/api/crops/:id", (req, res) => {
    try {
        const cropId = Number(req.params.id);

        if (!Number.isInteger(cropId) || cropId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid crop ID."
            });
        }

        const existing = db.prepare(`
            SELECT crop_id
            FROM crops
            WHERE crop_id = ?
        `).get(cropId);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Crop not found."
            });
        }

        const validation = validateCropInput(req.body);

        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                message: validation.message
            });
        }

        const values = validation.values;
        const relationCheck = validateCropRelations(values, cropId);

        if (!relationCheck.valid) {
            return res.status(400).json({
                success: false,
                message: relationCheck.message
            });
        }

        const duplicate = db.prepare(`
            SELECT crop_id
            FROM crops
            WHERE farm_id = ?
            AND season_id = ?
            AND LOWER(crop_name) = LOWER(?)
            AND crop_id != ?
        `).get(
            values.farmId,
            values.seasonId,
            values.cropName,
            cropId
        );

        if (duplicate) {
            return res.status(409).json({
                success: false,
                message:
                    "Another crop with this name is already registered for that farm and season."
            });
        }

        db.prepare(`
            UPDATE crops
            SET farm_id = ?,
                season_id = ?,
                crop_name = ?,
                cultivated_area = ?,
                water_requirement_per_acre = ?,
                fertilizer_requirement_per_acre = ?
            WHERE crop_id = ?
        `).run(
            values.farmId,
            values.seasonId,
            values.cropName,
            values.area,
            values.water,
            values.fertilizer,
            cropId
        );

        const crop = db.prepare(`
            SELECT
                c.*,
                f.farm_name,
                s.season_type,
                s.year
            FROM crops c
            JOIN farms f ON c.farm_id = f.farm_id
            JOIN seasons s ON c.season_id = s.season_id
            WHERE c.crop_id = ?
        `).get(cropId);

        res.json({
            success: true,
            message: "Crop updated successfully.",
            crop
        });

    } catch (error) {
        console.error("Update crop error:", error);

        res.status(500).json({
            success: false,
            message: "Could not update the crop."
        });
    }
});

// GET RESOURCE USAGE
app.get("/api/resource-usage", (req, res) => {
    try {
        const crops = db.prepare(`
            SELECT
                c.crop_id,
                c.crop_name,
                c.cultivated_area,

                c.water_requirement_per_acre * c.cultivated_area
                    AS required_water,

                c.actual_water_used,

                c.fertilizer_requirement_per_acre * c.cultivated_area
                    AS required_fertilizer,

                c.actual_fertilizer_used,

                f.farm_name,
                s.season_type,
                s.year

            FROM crops c
            JOIN farms f ON c.farm_id = f.farm_id
            LEFT JOIN seasons s ON c.season_id = s.season_id
            ORDER BY c.crop_id
        `).all();

        const history = db.prepare(`
            SELECT
                u.crop_id,
                c.crop_name,
                f.farm_name,
                u.resource_type,
                u.amount

            FROM resource_usage u
            JOIN crops c ON u.crop_id = c.crop_id
            JOIN farms f ON c.farm_id = f.farm_id
            ORDER BY u.rowid DESC
            LIMIT 50
        `).all();

        res.json({
            success: true,
            crops,
            history
        });

    } catch (error) {
        console.error("Resource usage retrieval error:", error);

        res.status(500).json({
            success: false,
            message: "Could not retrieve resource usage."
        });
    }
});

// RECORD / UPDATE RESOURCE USAGE
// Values sent by App.jsx are TOTAL usage values.
// They replace existing totals instead of being added to them.

app.post("/api/resource-usage", (req, res) => {
    try {
        const cropId = Number(req.body.crop_id);
        const water = Number(req.body.actual_water_used);
        const fertilizer = Number(req.body.actual_fertilizer_used);

        if (
            !Number.isInteger(cropId) ||
            cropId <= 0 ||
            !Number.isFinite(water) ||
            water < 0 ||
            !Number.isFinite(fertilizer) ||
            fertilizer < 0
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Select a crop and enter valid non-negative water and fertilizer totals."
            });
        }

        const crop = db.prepare(`
            SELECT crop_id
            FROM crops
            WHERE crop_id = ?
        `).get(cropId);

        if (!crop) {
            return res.status(404).json({
                success: false,
                message: "The selected crop was not found."
            });
        }

        // Save all changes together.
        // If any operation fails, SQLite rolls back the transaction.

        const saveUsage = db.transaction(() => {
            // Update the crop's current total values.
            db.prepare(`
                UPDATE crops
                SET actual_water_used = ?,
                    actual_fertilizer_used = ?
                WHERE crop_id = ?
            `).run(water, fertilizer, cropId);

            // Remove previous resource records for this crop.
            db.prepare(`
                DELETE FROM resource_usage
                WHERE crop_id = ?
            `).run(cropId);

            // Insert the current water total.
            db.prepare(`
                INSERT INTO resource_usage (
                    crop_id,
                    resource_type,
                    amount
                )
                VALUES (?, 'WATER', ?)
            `).run(cropId, water);

            // Insert the current fertilizer total.
            db.prepare(`
                INSERT INTO resource_usage (
                    crop_id,
                    resource_type,
                    amount
                )
                VALUES (?, 'FERTILIZER', ?)
            `).run(cropId, fertilizer);
        });

        saveUsage();

        const updatedCrop = db.prepare(`
            SELECT
                crop_id,
                crop_name,
                actual_water_used,
                actual_fertilizer_used
            FROM crops
            WHERE crop_id = ?
        `).get(cropId);

        res.json({
            success: true,
            message: "Resource usage updated successfully.",
            crop: updatedCrop
        });

    } catch (error) {
        console.error("Record resource usage error:", error);

        res.status(500).json({
            success: false,
            message: "Could not save resource usage."
        });
    }
});

// START SERVER
app.listen(PORT, () => {
    console.log("======================================");
    console.log("       FIELDNOTE BACKEND SERVER");
    console.log("======================================");
    console.log(`Server running at: http://localhost:${PORT}`);
    console.log(`Database connected: ${databasePath}`);
    console.log("======================================");
});
