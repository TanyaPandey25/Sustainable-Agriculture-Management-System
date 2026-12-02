package gui;

import database.DatabaseManager;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.sql.*;
import java.util.concurrent.Callable;
import java.util.LinkedHashMap;
import java.util.Map;

public class AgricultureGUI extends JFrame {

    private JTextField farmNameField, locationField, farmAreaField;
    private JTextField seasonYearField, startMonthField, endMonthField;
    private JTextField cropNameField, cropAreaField;
    private JTextField waterRequirementField, fertilizerRequirementField;
    private JTextField waterUsedField, fertilizerUsedField;
    private JTextField harvestField;

    private JComboBox<String> seasonTypeBox;
    private JComboBox<IdName> farmBox, seasonBox, cropBox;
    private JComboBox<String> growthStageBox;
    private JComboBox<IdName> cropProgressBox;

    private JTextArea reportArea;
    private JLabel statusLabel;

    private JTable seasonTable;
    private DefaultTableModel seasonTableModel;
    private JLabel seasonStatusLabel;

    public AgricultureGUI() {

        setTitle("Sustainable Agriculture and Crop Resource Management System");
        setSize(900, 650);
        setMinimumSize(new Dimension(700, 500));
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLocationRelativeTo(null);

        JTabbedPane tabs = new JTabbedPane();

        tabs.addTab("Manage Farms", new FarmManagementPanel(this::loadDropdownData));
        tabs.addTab("Register Season", createSeasonPanel());
        tabs.addTab("Manage Crops", new CropManagementPanel(this::loadDropdownData));
        tabs.addTab("Resource Usage", createResourcePanel());
        tabs.addTab("Crop Progress", createProgressPanel());
        tabs.addTab("Reports", createReportPanel());

        add(tabs, BorderLayout.CENTER);

        statusLabel = new JLabel("Ready");
        statusLabel.setBorder(
                BorderFactory.createEmptyBorder(8, 10, 8, 10)
        );

        add(statusLabel, BorderLayout.SOUTH);

        loadDropdownData();
    }

    // FORM PANEL
    private JPanel createFormPanel() {

        JPanel panel = new JPanel(new GridBagLayout());

        panel.setBorder(
                BorderFactory.createEmptyBorder(20, 30, 20, 30)
        );

        return panel;
    }

    private void addField(
            JPanel panel,
            GridBagConstraints gbc,
            String label,
            JComponent component,
            int row) {

        gbc.gridx = 0;
        gbc.gridy = row;
        gbc.weightx = 0.3;
        gbc.fill = GridBagConstraints.HORIZONTAL;

        panel.add(new JLabel(label), gbc);

        gbc.gridx = 1;
        gbc.weightx = 0.7;

        panel.add(component, gbc);
    }

    private GridBagConstraints constraints() {

        GridBagConstraints gbc = new GridBagConstraints();

        gbc.insets = new Insets(8, 8, 8, 8);
        gbc.anchor = GridBagConstraints.WEST;

        return gbc;
    }

    // FARM REGISTRATION
    private JPanel createFarmPanel() {

        JPanel panel = createFormPanel();
        GridBagConstraints gbc = constraints();

        farmNameField = new JTextField(20);
        locationField = new JTextField(20);
        farmAreaField = new JTextField(20);

        addField(panel, gbc, "Farm Name:", farmNameField, 0);
        addField(panel, gbc, "Location:", locationField, 1);
        addField(panel, gbc, "Total Area (acres):", farmAreaField, 2);

        JButton saveButton = new JButton("Register Farm");

        gbc.gridx = 1;
        gbc.gridy = 3;

        panel.add(saveButton, gbc);

        saveButton.addActionListener(e -> {

            String name = farmNameField.getText().trim();
            String location = locationField.getText().trim();

            executeTask("Registering farm...", () -> {

                double area = Double.parseDouble(
                        farmAreaField.getText().trim()
                );

                if (name.isEmpty() || location.isEmpty() || area <= 0) {
                    throw new IllegalArgumentException(
                            "Enter valid farm details."
                    );
                }

                String sql =
                        "INSERT INTO farms(farm_name, location, total_area) " +
                        "VALUES (?, ?, ?)";

                try (Connection con = DatabaseManager.getConnection();
                     PreparedStatement ps = con.prepareStatement(sql)) {

                    ps.setString(1, name);
                    ps.setString(2, location);
                    ps.setDouble(3, area);

                    ps.executeUpdate();
                }

                return "Farm registered successfully.";
            });

        });

        return panel;
    }

    // SEASON REGISTRATION
    private JPanel createSeasonPanel() {

        JPanel mainPanel = new JPanel(new BorderLayout(10, 10));
        mainPanel.setBorder(
                BorderFactory.createEmptyBorder(10, 15, 10, 15)
        );

        // SEASON REGISTRATION FORM
        JPanel formPanel = createFormPanel();
        GridBagConstraints gbc = constraints();

        seasonTypeBox = new JComboBox<>(
                new String[]{"KHARIF", "RABI", "ZAID"}
        );

        seasonYearField = new JTextField(20);
        startMonthField = new JTextField(20);
        endMonthField = new JTextField(20);

        addField(formPanel, gbc, "Season Type:", seasonTypeBox, 0);
        addField(formPanel, gbc, "Year:", seasonYearField, 1);
        addField(formPanel, gbc, "Start Month:", startMonthField, 2);
        addField(formPanel, gbc, "End Month:", endMonthField, 3);

        JButton saveButton = new JButton("Register Season");

        gbc.gridx = 1;
        gbc.gridy = 4;

        formPanel.add(saveButton, gbc);

        // REGISTERED SEASONS TABLE
        String[] columns = {
                "Season Type", "Year", "Start Month", "End Month"
        };

        seasonTableModel = new DefaultTableModel(columns, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false;
            }
        };

        seasonTable = new JTable(seasonTableModel);
        seasonTable.setRowHeight(25);
        seasonTable.setFillsViewportHeight(true);

        JScrollPane scrollPane = new JScrollPane(seasonTable);

        JLabel tableTitle = new JLabel("Registered Cultivation Seasons");
        tableTitle.setFont(new Font("Arial", Font.BOLD, 16));

        seasonStatusLabel = new JLabel("Loading seasons...");

        JPanel tablePanel = new JPanel(new BorderLayout(5, 8));
        tablePanel.add(tableTitle, BorderLayout.NORTH);
        tablePanel.add(scrollPane, BorderLayout.CENTER);
        tablePanel.add(seasonStatusLabel, BorderLayout.SOUTH);

        mainPanel.add(formPanel, BorderLayout.NORTH);
        mainPanel.add(tablePanel, BorderLayout.CENTER);

        // REGISTER SEASON BUTTON ACTION
        saveButton.addActionListener(e -> {

            executeTask("Registering season...", () -> {

                int year = Integer.parseInt(
                        seasonYearField.getText().trim()
                );

                String start = startMonthField.getText().trim();
                String end = endMonthField.getText().trim();
                String seasonType = seasonTypeBox.getSelectedItem().toString();

                if (year <= 0 || start.isEmpty() || end.isEmpty()) {
                    throw new IllegalArgumentException(
                            "Enter valid season details."
                    );
                }

                // Check whether this season is already registered
                String checkSql =
                        "SELECT season_id FROM seasons " +
                        "WHERE UPPER(season_type) = UPPER(?) AND year = ?";

                try (Connection con = DatabaseManager.getConnection();
                     PreparedStatement checkPs = con.prepareStatement(checkSql)) {

                    checkPs.setString(1, seasonType);
                    checkPs.setInt(2, year);

                    try (ResultSet rs = checkPs.executeQuery()) {

                        if (rs.next()) {
                            return seasonType + " " + year
                                    + " is already registered. "
                                    + "Select the existing season when registering crops.";
                        }
                    }
                }

                // Insert only if the season does not already exist
                String insertSql =
                        "INSERT INTO seasons(season_type, year, start_month, end_month) " +
                        "VALUES (?, ?, ?, ?)";

                try (Connection con = DatabaseManager.getConnection();
                     PreparedStatement ps = con.prepareStatement(insertSql)) {

                    ps.setString(1, seasonType);
                    ps.setInt(2, year);
                    ps.setString(3, start);
                    ps.setString(4, end);

                    ps.executeUpdate();
                }

                return "Cultivation season registered successfully.";
            });
        });

        // LOAD EXISTING SEASONS
        loadRegisteredSeasons();

        return mainPanel;
    }

    // CROP REGISTRATION
    private JPanel createCropPanel() {

        JPanel panel = createFormPanel();
        GridBagConstraints gbc = constraints();

        farmBox = new JComboBox<>();
        seasonBox = new JComboBox<>();

        cropNameField = new JTextField(20);
        cropAreaField = new JTextField(20);
        waterRequirementField = new JTextField(20);
        fertilizerRequirementField = new JTextField(20);

        addField(panel, gbc, "Farm:", farmBox, 0);
        addField(panel, gbc, "Cultivation Season:", seasonBox, 1);
        addField(panel, gbc, "Crop Name:", cropNameField, 2);
        addField(panel, gbc, "Cultivated Area (acres):", cropAreaField, 3);

        addField(
                panel, gbc,
                "Water Requirement per Acre (litres):",
                waterRequirementField, 4
        );

        addField(
                panel, gbc,
                "Fertilizer Requirement per Acre (kg):",
                fertilizerRequirementField, 5
        );

        JButton saveButton = new JButton("Register Crop");

        gbc.gridx = 1;
        gbc.gridy = 6;

        panel.add(saveButton, gbc);

        saveButton.addActionListener(e -> {

            executeTask("Registering crop...", () -> {

                IdName farm = (IdName) farmBox.getSelectedItem();
                IdName season = (IdName) seasonBox.getSelectedItem();

                if (farm == null || season == null) {
                    throw new IllegalArgumentException(
                            "Register a farm and season first."
                    );
                }

                String name = cropNameField.getText().trim();

                double area = Double.parseDouble(
                        cropAreaField.getText().trim()
                );

                double water = Double.parseDouble(
                        waterRequirementField.getText().trim()
                );

                double fertilizer = Double.parseDouble(
                        fertilizerRequirementField.getText().trim()
                );

                if (name.isEmpty() || area <= 0 ||
                        water <= 0 || fertilizer <= 0) {

                    throw new IllegalArgumentException(
                            "Enter valid crop details."
                    );
                }

                String sql =
                        "INSERT INTO crops(farm_id, season_id, crop_name, " +
                        "cultivated_area, water_requirement_per_acre, " +
                        "fertilizer_requirement_per_acre) " +
                        "VALUES (?, ?, ?, ?, ?, ?)";

                try (Connection con = DatabaseManager.getConnection();
                     PreparedStatement ps = con.prepareStatement(sql)) {

                    ps.setInt(1, farm.id);
                    ps.setInt(2, season.id);
                    ps.setString(3, name);
                    ps.setDouble(4, area);
                    ps.setDouble(5, water);
                    ps.setDouble(6, fertilizer);

                    ps.executeUpdate();
                }

                return "Crop registered successfully.";
            });

        });

        return panel;
    }

    // RESOURCE USAGE
    private JPanel createResourcePanel() {

        JPanel panel = createFormPanel();
        GridBagConstraints gbc = constraints();

        cropBox = new JComboBox<>();

        waterUsedField = new JTextField(20);
        fertilizerUsedField = new JTextField(20);

        addField(panel, gbc, "Select Crop:", cropBox, 0);
        addField(panel, gbc, "Water Used (litres):", waterUsedField, 1);
        addField(panel, gbc, "Fertilizer Used (kg):", fertilizerUsedField, 2);

        JButton saveButton = new JButton("Save Resource Usage");

        gbc.gridx = 1;
        gbc.gridy = 3;

        panel.add(saveButton, gbc);

        saveButton.addActionListener(e -> {

            executeTask("Saving resource usage...", () -> {

                IdName crop = (IdName) cropBox.getSelectedItem();

                if (crop == null) {
                    throw new IllegalArgumentException(
                            "Register a crop first."
                    );
                }

                double water = Double.parseDouble(
                        waterUsedField.getText().trim()
                );

                double fertilizer = Double.parseDouble(
                        fertilizerUsedField.getText().trim()
                );

                if (water <= 0 || fertilizer <= 0) {
                    throw new IllegalArgumentException(
                            "Resource amounts must be greater than zero."
                    );
                }

                try (Connection con = DatabaseManager.getConnection()) {

                    con.setAutoCommit(false);

                    try {

                        String update =
                                "UPDATE crops SET actual_water_used = ?, " +
                                "actual_fertilizer_used = ? WHERE crop_id = ?";

                        try (PreparedStatement ps = con.prepareStatement(update)) {

                            ps.setDouble(1, water);
                            ps.setDouble(2, fertilizer);
                            ps.setInt(3, crop.id);

                            ps.executeUpdate();
                        }

                        String delete =
                                "DELETE FROM resource_usage WHERE crop_id = ?";

                        try (PreparedStatement ps = con.prepareStatement(delete)) {

                            ps.setInt(1, crop.id);
                            ps.executeUpdate();
                        }

                        insertResource(con, crop.id, "WATER", water);
                        insertResource(con, crop.id, "FERTILIZER", fertilizer);

                        con.commit();

                    } catch (SQLException ex) {

                        con.rollback();
                        throw ex;
                    }
                }

                return "Resource usage saved successfully.";
            });

        });

        return panel;
    }

    private void insertResource(
            Connection con,
            int cropId,
            String type,
            double amount) throws SQLException {

        String sql =
                "INSERT INTO resource_usage(crop_id, resource_type, amount) " +
                "VALUES (?, ?, ?)";

        try (PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setInt(1, cropId);
            ps.setString(2, type);
            ps.setDouble(3, amount);

            ps.executeUpdate();
        }
    }

    // CROP GROWTH AND HARVEST
    private JPanel createProgressPanel() {

        JPanel panel = createFormPanel();
        GridBagConstraints gbc = constraints();

        cropProgressBox = new JComboBox<>();

        growthStageBox = new JComboBox<>(
                new String[]{
                        "NOT_STARTED", "SEEDLING", "VEGETATIVE",
                        "FLOWERING", "MATURITY", "HARVESTED"
                }
        );

        harvestField = new JTextField(20);

        addField(panel, gbc, "Select Crop:", cropProgressBox, 0);
        addField(panel, gbc, "Growth Stage:", growthStageBox, 1);
        addField(panel, gbc, "Harvest Quantity (kg):", harvestField, 2);

        JButton saveButton = new JButton("Update Crop Progress");

        gbc.gridx = 1;
        gbc.gridy = 3;

        panel.add(saveButton, gbc);

        saveButton.addActionListener(e -> {

            executeTask("Updating crop progress...", () -> {

                IdName crop = (IdName) cropProgressBox.getSelectedItem();

                if (crop == null) {
                    throw new IllegalArgumentException(
                            "Register a crop first."
                    );
                }

                double harvest = Double.parseDouble(
                        harvestField.getText().trim()
                );

                if (harvest < 0) {
                    throw new IllegalArgumentException(
                            "Harvest quantity cannot be negative."
                    );
                }

                String sql =
                        "UPDATE crops SET growth_stage = ?, harvest_quantity = ? " +
                        "WHERE crop_id = ?";

                try (Connection con = DatabaseManager.getConnection();
                     PreparedStatement ps = con.prepareStatement(sql)) {

                    ps.setString(1, growthStageBox.getSelectedItem().toString());
                    ps.setDouble(2, harvest);
                    ps.setInt(3, crop.id);

                    ps.executeUpdate();
                }

                return "Crop progress updated successfully.";
            });

        });

        return panel;
    }

    // REPORTS AND COMPARISON
    private JPanel createReportPanel() {

        JPanel panel = new JPanel(new BorderLayout(10, 10));

        panel.setBorder(
                BorderFactory.createEmptyBorder(15, 15, 15, 15)
        );

        JPanel buttons = new JPanel(
                new FlowLayout(FlowLayout.LEFT, 10, 5)
        );

        JButton reportButton = new JButton("Generate Resource Report");
        JButton comparisonButton = new JButton("Compare Crops");

        buttons.add(reportButton);
        buttons.add(comparisonButton);

        reportArea = new JTextArea();

        reportArea.setEditable(false);
        reportArea.setFont(new Font("Monospaced", Font.PLAIN, 13));
        reportArea.setMargin(new Insets(10, 10, 10, 10));
        reportArea.setLineWrap(false);

        JScrollPane scrollPane = new JScrollPane(
                reportArea,
                JScrollPane.VERTICAL_SCROLLBAR_AS_NEEDED,
                JScrollPane.HORIZONTAL_SCROLLBAR_AS_NEEDED
        );

        panel.add(buttons, BorderLayout.NORTH);
        panel.add(scrollPane, BorderLayout.CENTER);

        reportButton.addActionListener(e -> generateReport(false));
        comparisonButton.addActionListener(e -> generateReport(true));

        return panel;
    }

    // GENERATE RESOURCE REPORTS AND CROP COMPARISON
    private void generateReport(boolean comparison) {

        statusLabel.setText(
                comparison
                        ? "Comparing crop resources..."
                        : "Generating resource report..."
        );

        new SwingWorker<String, Void>() {

            @Override
            protected String doInBackground() throws Exception {

                StringBuilder result = new StringBuilder();

                // Store resource totals separately for each season.
                // Array positions:
                // 0 = crop count
                // 1 = cultivated area
                // 2 = required water
                // 3 = used water
                // 4 = required fertilizer
                // 5 = used fertilizer

                Map<String, double[]> seasonalTotals =
                        new LinkedHashMap<>();

                String sql =
                        "SELECT c.crop_name, f.farm_name, s.season_type, s.year, " +
                        "s.start_month, s.end_month, " +
                        "c.cultivated_area, c.water_requirement_per_acre, " +
                        "c.fertilizer_requirement_per_acre, c.actual_water_used, " +
                        "c.actual_fertilizer_used, c.growth_stage, c.harvest_quantity " +
                        "FROM crops c " +
                        "JOIN farms f ON c.farm_id = f.farm_id " +
                        "LEFT JOIN seasons s ON c.season_id = s.season_id " +
                        "ORDER BY s.year, s.season_type, f.farm_name, c.crop_name";

                try (Connection con = DatabaseManager.getConnection();
                     Statement statement = con.createStatement();
                     ResultSet rs = statement.executeQuery(sql)) {

                    if (comparison) {

                        result.append("CROP RESOURCE COMPARISON\n");
                        result.append("============================================================\n\n");

                        result.append(String.format(
                                "%-20s %18s %22s%n",
                                "CROP",
                                "WATER USAGE (%)",
                                "FERTILIZER USAGE (%)"
                        ));

                        result.append("------------------------------------------------------------\n");

                    } else {

                        result.append("SUSTAINABLE AGRICULTURE RESOURCE REPORT\n");
                        result.append("========================================\n\n");
                    }

                    boolean recordsFound = false;

                    while (rs.next()) {

                        recordsFound = true;

                        String crop = rs.getString("crop_name");

                        double area = rs.getDouble("cultivated_area");

                        double requiredWater =
                                area * rs.getDouble("water_requirement_per_acre");

                        double requiredFertilizer =
                                area * rs.getDouble("fertilizer_requirement_per_acre");

                        double usedWater =
                                rs.getDouble("actual_water_used");

                        double usedFertilizer =
                                rs.getDouble("actual_fertilizer_used");

                        double waterPercent = requiredWater == 0
                                ? 0 : usedWater / requiredWater * 100;

                        double fertilizerPercent = requiredFertilizer == 0
                                ? 0 : usedFertilizer / requiredFertilizer * 100;

                        if (comparison) {

                            result.append(String.format(
                                    "%-20.20s %17.2f %21.2f%n",
                                    crop,
                                    waterPercent,
                                    fertilizerPercent
                            ));

                        } else {

                            String seasonType = rs.getString("season_type");
                            String seasonYear = rs.getString("year");
                            String startMonth = rs.getString("start_month");
                            String endMonth = rs.getString("end_month");

                            String seasonKey;

                            if (seasonType != null) {
                                seasonKey = seasonType + " " + seasonYear;
                            } else {
                                seasonKey = "Not assigned";
                            }

                            // Creating the season entry if it does not exist.
                            double[] totals = seasonalTotals.computeIfAbsent(
                                    seasonKey,
                                    key -> new double[6]
                            );

                            // Adding the current crop's values to its season.
                            totals[0]++;
                            totals[1] += area;
                            totals[2] += requiredWater;
                            totals[3] += usedWater;
                            totals[4] += requiredFertilizer;
                            totals[5] += usedFertilizer;

                            // INDIVIDUAL CROP REPORT
                            result.append("Farm: ")
                                    .append(rs.getString("farm_name")).append("\n");

                            result.append("Crop: ")
                                    .append(crop).append("\n");

                            result.append("Season: ");

                            if (seasonType != null) {

                                result.append(seasonType)
                                        .append(" ")
                                        .append(seasonYear)
                                        .append(" (")
                                        .append(startMonth)
                                        .append(" to ")
                                        .append(endMonth)
                                        .append(")");

                            } else {

                                result.append("Not assigned");
                            }

                            result.append("\n");

                            result.append("Cultivated Area: ")
                                    .append(area).append(" acres\n");

                            result.append("\nRESOURCE UTILIZATION\n");

                            result.append("Water Required: ")
                                    .append(requiredWater).append(" litres\n");

                            result.append("Water Used: ")
                                    .append(usedWater).append(" litres\n");

                            result.append("Water Usage: ")
                                    .append(String.format("%.2f%%", waterPercent))
                                    .append("\n");

                            result.append("Fertilizer Required: ")
                                    .append(requiredFertilizer).append(" kg\n");

                            result.append("Fertilizer Used: ")
                                    .append(usedFertilizer).append(" kg\n");

                            result.append("Fertilizer Usage: ")
                                    .append(String.format("%.2f%%", fertilizerPercent))
                                    .append("\n");

                            result.append("\nRESOURCE RECOMMENDATIONS\n");

                            result.append("Water: ")
                                    .append(getRecommendation(waterPercent, "water"))
                                    .append("\n");

                            result.append("Fertilizer: ")
                                    .append(getRecommendation(fertilizerPercent, "fertilizer"))
                                    .append("\n");

                            result.append("\nCROP PROGRESS\n");

                            result.append("Growth Stage: ")
                                    .append(rs.getString("growth_stage")).append("\n");

                            result.append("Harvest: ")
                                    .append(rs.getDouble("harvest_quantity"))
                                    .append(" kg\n");

                            result.append("----------------------------------------\n\n");
                        }
                    }

                    if (!recordsFound) {

                        result.append("No crop records available.");

                    } else if (!comparison) {

                        // SEASON-WISE RESOURCE SUMMARY
                        result.append("\n\n");
                        result.append("SEASON-WISE RESOURCE SUMMARY\n");
                        result.append("========================================\n\n");

                        for (Map.Entry<String, double[]> entry
                                : seasonalTotals.entrySet()) {

                            double[] totals = entry.getValue();

                            double totalRequiredWater = totals[2];
                            double totalUsedWater = totals[3];

                            double totalRequiredFertilizer = totals[4];
                            double totalUsedFertilizer = totals[5];

                            double waterPercentage =
                                    totalRequiredWater == 0
                                            ? 0
                                            : totalUsedWater / totalRequiredWater * 100;

                            double fertilizerPercentage =
                                    totalRequiredFertilizer == 0
                                            ? 0
                                            : totalUsedFertilizer
                                                    / totalRequiredFertilizer * 100;

                            result.append("Season: ")
                                    .append(entry.getKey()).append("\n");

                            result.append("Number of Crops: ")
                                    .append((int) totals[0]).append("\n");

                            result.append("Total Cultivated Area: ")
                                    .append(totals[1]).append(" acres\n");

                            result.append("\nWATER UTILIZATION\n");

                            result.append("Total Water Required: ")
                                    .append(totalRequiredWater).append(" litres\n");

                            result.append("Total Water Used: ")
                                    .append(totalUsedWater).append(" litres\n");

                            result.append("Water Usage: ")
                                    .append(String.format("%.2f%%", waterPercentage))
                                    .append("\n");

                            result.append("\nFERTILIZER UTILIZATION\n");

                            result.append("Total Fertilizer Required: ")
                                    .append(totalRequiredFertilizer).append(" kg\n");

                            result.append("Total Fertilizer Used: ")
                                    .append(totalUsedFertilizer).append(" kg\n");

                            result.append("Fertilizer Usage: ")
                                    .append(String.format("%.2f%%", fertilizerPercentage))
                                    .append("\n");

                            result.append("----------------------------------------\n\n");
                        }
                    }
                }

                return result.toString();
            }

            @Override
            protected void done() {

                try {

                    String report = get();

                    reportArea.setText(report);
                    reportArea.setCaretPosition(0);

                    statusLabel.setText(
                            comparison
                                    ? "Crop comparison generated successfully."
                                    : "Resource report generated successfully."
                    );

                } catch (Exception e) {

                    statusLabel.setText("Could not generate report.");

                    Throwable cause = e.getCause() == null
                            ? e : e.getCause();

                    JOptionPane.showMessageDialog(
                            AgricultureGUI.this,
                            cause.getMessage(),
                            "Report Error",
                            JOptionPane.ERROR_MESSAGE
                    );
                }
            }

        }.execute();
    }

    // AUTOMATIC RESOURCE RECOMMENDATION BASED ON THE DATA
    private String getRecommendation(
            double usagePercentage,
            String resource) {

        if (usagePercentage == 0) {

            return "No " + resource + " usage recorded yet. "
                    + "Record resource usage and monitor crop requirements.";

        } else if (usagePercentage < 90) {

            return "Usage is below the estimated requirement. "
                    + "Check crop conditions and assess whether additional "
                    + resource + " is needed.";

        } else if (usagePercentage <= 100) {

            return "Usage is within the recommended project range. "
                    + "Maintain current resource management.";

        } else {

            return "Usage exceeds the estimated requirement. "
                    + "Review consumption and reduce possible wastage.";
        }
    }

    // LOAD REGISTERED SEASONS INTO THE SEASON TABLE
    private void loadRegisteredSeasons() {

        if (seasonTableModel == null || seasonStatusLabel == null) {
            return;
        }

        seasonStatusLabel.setText("Loading seasons...");

        new SwingWorker<Object[][], Void>() {

            @Override
            protected Object[][] doInBackground() throws Exception {

                java.util.ArrayList<Object[]> rows = new java.util.ArrayList<>();

                String sql =
                        "SELECT season_type, year, start_month, end_month " +
                        "FROM seasons " +
                        "ORDER BY year DESC, " +
                        "CASE UPPER(season_type) " +
                        "WHEN 'KHARIF' THEN 1 " +
                        "WHEN 'RABI' THEN 2 " +
                        "WHEN 'ZAID' THEN 3 " +
                        "ELSE 4 END";

                try (Connection con = DatabaseManager.getConnection();
                     Statement statement = con.createStatement();
                     ResultSet rs = statement.executeQuery(sql)) {

                    while (rs.next()) {
                        rows.add(new Object[]{
                                rs.getString("season_type"),
                                rs.getInt("year"),
                                rs.getString("start_month"),
                                rs.getString("end_month")
                        });
                    }
                }

                return rows.toArray(new Object[0][]);
            }

            @Override
            protected void done() {

                try {
                    Object[][] rows = get();

                    seasonTableModel.setRowCount(0);

                    for (Object[] row : rows) {
                        seasonTableModel.addRow(row);
                    }

                    if (rows.length == 0) {
                        seasonStatusLabel.setText("No seasons registered yet.");
                    } else {
                        seasonStatusLabel.setText(
                                "Total registered seasons: " + rows.length
                        );
                    }

                } catch (Exception e) {
                    seasonStatusLabel.setText("Could not load registered seasons.");

                    Throwable cause = e.getCause() == null
                            ? e : e.getCause();

                    JOptionPane.showMessageDialog(
                            AgricultureGUI.this,
                            cause.getMessage(),
                            "Season Loading Error",
                            JOptionPane.ERROR_MESSAGE
                    );
                }
            }

        }.execute();
    }

    // TO LOAD DATABASE VALUES INTO DROPDOWNS
    private void loadDropdownData() {

        new SwingWorker<Object[][], Void>() {

            @Override
            protected Object[][] doInBackground() throws Exception {

                Object[][] data = new Object[4][];

                try (Connection con = DatabaseManager.getConnection()) {

                    data[0] = readItems(
                            con,
                            "SELECT farm_id, farm_name FROM farms"
                    );

                    data[1] = readItems(
                            con,
                            "SELECT season_id, season_type || ' ' || year FROM seasons"
                    );

                    data[2] = readItems(
                            con,
                            "SELECT crop_id, crop_name FROM crops"
                    );

                    data[3] = data[2];
                }

                return data;
            }

            private IdName[] readItems(
                    Connection con,
                    String sql) throws SQLException {

                java.util.ArrayList<IdName> items =
                        new java.util.ArrayList<>();

                try (Statement st = con.createStatement();
                     ResultSet rs = st.executeQuery(sql)) {

                    while (rs.next()) {

                        items.add(new IdName(
                                rs.getInt(1),
                                rs.getString(2)
                        ));
                    }
                }

                return items.toArray(new IdName[0]);
            }

            @Override
            protected void done() {

                try {

                    Object[][] data = get();

                    updateComboBox(farmBox, (IdName[]) data[0]);
                    updateComboBox(seasonBox, (IdName[]) data[1]);
                    updateComboBox(cropBox, (IdName[]) data[2]);
                    updateComboBox(cropProgressBox, (IdName[]) data[3]);

                    statusLabel.setText("Database records loaded.");

                } catch (Exception e) {

                    statusLabel.setText("Could not load dropdown data.");

                    Throwable cause = e.getCause() == null
                            ? e : e.getCause();

                    JOptionPane.showMessageDialog(
                            AgricultureGUI.this,
                            cause.getMessage(),
                            "Database Error",
                            JOptionPane.ERROR_MESSAGE
                    );
                }
            }

        }.execute();
    }

    private void updateComboBox(
            JComboBox<IdName> comboBox,
            IdName[] items) {

        if (comboBox == null) {
            return;
        }

        comboBox.removeAllItems();

        for (IdName item : items) {
            comboBox.addItem(item);
        }
    }

    // DB OPERATIONS IN BACKGROUND THREADS
    private void executeTask(
            String message,
            Callable<String> task) {

        statusLabel.setText(message);

        new SwingWorker<String, Void>() {

            @Override
            protected String doInBackground() throws Exception {
                return task.call();
            }

            @Override
            protected void done() {

                try {

                    String result = get();

                    statusLabel.setText(result);

                    JOptionPane.showMessageDialog(
                            AgricultureGUI.this,
                            result,
                            "Success",
                            JOptionPane.INFORMATION_MESSAGE
                    );

                    loadDropdownData();
                    loadRegisteredSeasons();

                } catch (Exception e) {

                    Throwable cause = e.getCause() == null
                            ? e : e.getCause();

                    statusLabel.setText("Operation failed.");

                    JOptionPane.showMessageDialog(
                            AgricultureGUI.this,
                            cause.getMessage(),
                            "Error",
                            JOptionPane.ERROR_MESSAGE
                    );
                }
            }

        }.execute();
    }

    // DATABASE ID AND DISPLAY NAME
    private static class IdName {

        int id;
        String name;

        IdName(int id, String name) {

            this.id = id;
            this.name = name;
        }

        @Override
        public String toString() {
            return name;
        }
    }

    // APPLICATION ENTRY POINT
    public static void main(String[] args) {

        SwingUtilities.invokeLater(() -> {

            AgricultureGUI gui = new AgricultureGUI();
            gui.setVisible(true);

        });
    }
}