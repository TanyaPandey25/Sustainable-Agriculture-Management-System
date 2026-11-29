
package gui;

import database.DatabaseManager;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import javax.swing.table.TableColumn;
import java.awt.*;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;

public class CropManagementPanel extends JPanel {

    private JComboBox<IdName> farmBox;
    private JComboBox<IdName> seasonBox;

    private JTextField cropNameField;
    private JTextField cropAreaField;
    private JTextField waterRequirementField;
    private JTextField fertilizerRequirementField;

    private JTable cropTable;
    private DefaultTableModel tableModel;

    private JLabel statusLabel;

    private JButton registerButton;
    private JButton updateButton;
    private JButton deleteButton;

    private int selectedCropId = -1;

    private final Runnable onDataChanged;

    public CropManagementPanel(Runnable onDataChanged) {

        this.onDataChanged = onDataChanged;

        setLayout(new BorderLayout(12, 12));

        setBorder(
                BorderFactory.createEmptyBorder(20, 25, 15, 25)
        );

        add(createFormPanel(), BorderLayout.NORTH);
        add(createTablePanel(), BorderLayout.CENTER);
        add(createStatusPanel(), BorderLayout.SOUTH);

        loadFormOptions();
        refreshTable();
    }

    // CROP DETAILS FORM
    private JPanel createFormPanel() {

        JPanel panel = new JPanel(new GridBagLayout());

        panel.setBorder(
                BorderFactory.createTitledBorder("Crop Details")
        );

        GridBagConstraints gbc = new GridBagConstraints();

        gbc.insets = new Insets(7, 8, 7, 8);
        gbc.fill = GridBagConstraints.HORIZONTAL;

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

        JPanel buttons = new JPanel(
                new FlowLayout(FlowLayout.LEFT)
        );

        registerButton = new JButton("Register Crop");
        updateButton = new JButton("Update Crop");
        deleteButton = new JButton("Delete Crop");

        JButton clearButton = new JButton("Clear Form");
        JButton refreshButton = new JButton("Refresh");

        updateButton.setEnabled(false);
        deleteButton.setEnabled(false);

        buttons.add(registerButton);
        buttons.add(updateButton);
        buttons.add(deleteButton);
        buttons.add(clearButton);
        buttons.add(refreshButton);

        gbc.gridx = 0;
        gbc.gridy = 6;
        gbc.gridwidth = 2;

        panel.add(buttons, gbc);

        registerButton.addActionListener(e -> registerCrop());

        updateButton.addActionListener(e -> updateCrop());

        deleteButton.addActionListener(e -> deleteCrop());

        clearButton.addActionListener(e -> clearForm());

        refreshButton.addActionListener(e -> {
            loadFormOptions();
            refreshTable();
        });

        return panel;
    }

    // ADD FORM FIELD
    private void addField(
            JPanel panel,
            GridBagConstraints gbc,
            String label,
            JComponent component,
            int row) {

        gbc.gridx = 0;
        gbc.gridy = row;
        gbc.gridwidth = 1;
        gbc.weightx = 0.3;

        panel.add(new JLabel(label), gbc);

        gbc.gridx = 1;
        gbc.weightx = 0.7;

        panel.add(component, gbc);
    }

    // REGISTERED CROPS TABLE
    private JPanel createTablePanel() {

        JPanel panel = new JPanel(
                new BorderLayout(5, 8)
        );

        panel.setBorder(
                BorderFactory.createTitledBorder("Registered Crops")
        );

        tableModel = new DefaultTableModel(
                new String[]{
                        "Crop ID",
                        "Crop Name",
                        "Farm",
                        "Season",
                        "Area (acres)",
                        "Water Required/Acre (L)",
                        "Fertilizer Required/Acre (kg)",
                        "Water Used (L)",
                        "Fertilizer Used (kg)",
                        "Growth Stage",
                        "Harvest (kg)",
                        "Farm ID (internal)",
                        "Season ID (internal)"
                },
                0
        ) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false;
            }
        };

        cropTable = new JTable(tableModel);

        cropTable.setSelectionMode(
                ListSelectionModel.SINGLE_SELECTION
        );

        cropTable.setRowHeight(25);

        cropTable.getTableHeader().setReorderingAllowed(false);

        cropTable.setAutoResizeMode(
                JTable.AUTO_RESIZE_OFF
        );

        // Hide internal ID columns from the visible table.
        TableColumn farmIdColumn =
                cropTable.getColumnModel().getColumn(11);

        TableColumn seasonIdColumn =
                cropTable.getColumnModel().getColumn(12);

        cropTable.removeColumn(seasonIdColumn);
        cropTable.removeColumn(farmIdColumn);

        cropTable.getSelectionModel().addListSelectionListener(e -> {

            if (!e.getValueIsAdjusting()) {
                loadSelectedCrop();
            }
        });

        panel.add(
                new JScrollPane(cropTable),
                BorderLayout.CENTER
        );

        return panel;
    }

    // STATUS MESSAGE
    private JPanel createStatusPanel() {

        JPanel panel = new JPanel(
                new BorderLayout()
        );

        statusLabel = new JLabel("Loading crop records...");

        panel.add(statusLabel, BorderLayout.CENTER);

        return panel;
    }

    // REGISTER CROP
    private void registerCrop() {

        IdName farm = (IdName) farmBox.getSelectedItem();
        IdName season = (IdName) seasonBox.getSelectedItem();

        String name = cropNameField.getText().trim();

        double area;
        double water;
        double fertilizer;

        try {

            if (farm == null) {
                throw new IllegalArgumentException(
                        "Register a farm before registering a crop."
                );
            }

            if (name.isEmpty()) {
                throw new IllegalArgumentException(
                        "Enter the crop name."
                );
            }

            area = readPositiveNumber(
                    cropAreaField,
                    "Cultivated area"
            );

            water = readPositiveNumber(
                    waterRequirementField,
                    "Water requirement"
            );

            fertilizer = readPositiveNumber(
                    fertilizerRequirementField,
                    "Fertilizer requirement"
            );

        } catch (IllegalArgumentException e) {

            showMessage(e.getMessage());
            return;
        }

        int farmId = farm.id;

        Integer seasonId = season == null || season.id == 0
                ? null : season.id;

        executeTask("Registering crop...", () -> {

            String sql =
                    "INSERT INTO crops " +
                    "(farm_id, season_id, crop_name, cultivated_area, " +
                    "water_requirement_per_acre, fertilizer_requirement_per_acre) " +
                    "VALUES (?, ?, ?, ?, ?, ?)";

            try (Connection con = DatabaseManager.getConnection();
                 PreparedStatement ps = con.prepareStatement(sql)) {

                ps.setInt(1, farmId);

                if (seasonId == null) {
                    ps.setNull(2, java.sql.Types.INTEGER);
                } else {
                    ps.setInt(2, seasonId);
                }

                ps.setString(3, name);
                ps.setDouble(4, area);
                ps.setDouble(5, water);
                ps.setDouble(6, fertilizer);

                ps.executeUpdate();
            }

            return "Crop registered successfully.";
        });
    }

    // UPDATE SELECTED CROP
    private void updateCrop() {

        if (selectedCropId == -1) {
            showMessage("Select a crop from the table first.");
            return;
        }

        IdName farm = (IdName) farmBox.getSelectedItem();
        IdName season = (IdName) seasonBox.getSelectedItem();

        String name = cropNameField.getText().trim();

        double area;
        double water;
        double fertilizer;

        try {

            if (farm == null) {
                throw new IllegalArgumentException(
                        "Select a farm."
                );
            }

            if (name.isEmpty()) {
                throw new IllegalArgumentException(
                        "Enter the crop name."
                );
            }

            area = readPositiveNumber(
                    cropAreaField,
                    "Cultivated area"
            );

            water = readPositiveNumber(
                    waterRequirementField,
                    "Water requirement"
            );

            fertilizer = readPositiveNumber(
                    fertilizerRequirementField,
                    "Fertilizer requirement"
            );

        } catch (IllegalArgumentException e) {

            showMessage(e.getMessage());
            return;
        }

        int cropId = selectedCropId;
        int farmId = farm.id;

        Integer seasonId = season == null || season.id == 0
                ? null : season.id;

        executeTask("Updating crop...", () -> {

            String sql =
                    "UPDATE crops SET " +
                    "farm_id = ?, season_id = ?, crop_name = ?, " +
                    "cultivated_area = ?, water_requirement_per_acre = ?, " +
                    "fertilizer_requirement_per_acre = ? " +
                    "WHERE crop_id = ?";

            try (Connection con = DatabaseManager.getConnection();
                 PreparedStatement ps = con.prepareStatement(sql)) {

                ps.setInt(1, farmId);

                if (seasonId == null) {
                    ps.setNull(2, java.sql.Types.INTEGER);
                } else {
                    ps.setInt(2, seasonId);
                }

                ps.setString(3, name);
                ps.setDouble(4, area);
                ps.setDouble(5, water);
                ps.setDouble(6, fertilizer);
                ps.setInt(7, cropId);

                int rows = ps.executeUpdate();

                if (rows == 0) {
                    throw new SQLException(
                            "The selected crop no longer exists."
                    );
                }
            }

            return "Crop updated successfully.";
        });
    }

    // DELETE SELECTED CROP
    private void deleteCrop() {

        if (selectedCropId == -1) {
            showMessage("Select a crop from the table first.");
            return;
        }

        int choice = JOptionPane.showConfirmDialog(
                this,

                "Are you sure you want to delete this crop?\n\n" +
                "Its associated resource usage records will also be deleted.",

                "Confirm Crop Deletion",

                JOptionPane.YES_NO_OPTION,

                JOptionPane.WARNING_MESSAGE
        );

        if (choice != JOptionPane.YES_OPTION) {
            return;
        }

        int cropIdToDelete = selectedCropId;

        executeTask("Deleting crop...", () -> {

            String sql =
                    "DELETE FROM crops WHERE crop_id = ?";

            try (Connection con = DatabaseManager.getConnection();
                 PreparedStatement ps = con.prepareStatement(sql)) {

                ps.setInt(1, cropIdToDelete);

                int rows = ps.executeUpdate();

                if (rows == 0) {
                    throw new SQLException(
                            "The selected crop no longer exists."
                    );
                }
            }

            return "Crop deleted successfully.";
        });
    }

    // LOAD SELECTED CROP INTO FORM
    private void loadSelectedCrop() {

        int row = cropTable.getSelectedRow();

        if (row == -1) {

            selectedCropId = -1;

            updateButton.setEnabled(false);
            deleteButton.setEnabled(false);

            return;
        }

        selectedCropId = Integer.parseInt(
                tableModel.getValueAt(row, 0).toString()
        );

        cropNameField.setText(
                tableModel.getValueAt(row, 1).toString()
        );

        // Select the farm using its unique database ID.
        int farmId = Integer.parseInt(
                tableModel.getValueAt(row, 11).toString()
        );

        selectComboItemById(farmBox, farmId);

        // Select the season using its unique database ID.
        Object seasonIdValue = tableModel.getValueAt(row, 12);

        if (seasonIdValue == null) {
            selectComboItemById(seasonBox, 0);
        } else {
            int seasonId = Integer.parseInt(
                    seasonIdValue.toString()
            );

            selectComboItemById(seasonBox, seasonId);
        }

        cropAreaField.setText(
                tableModel.getValueAt(row, 4).toString()
        );

        waterRequirementField.setText(
                tableModel.getValueAt(row, 5).toString()
        );

        fertilizerRequirementField.setText(
                tableModel.getValueAt(row, 6).toString()
        );

        updateButton.setEnabled(true);
        deleteButton.setEnabled(true);

        statusLabel.setText(
                "Selected crop ID: " + selectedCropId
        );
    }

    // SELECT A FARM OR SEASON USING ITS DATABASE ID
    private void selectComboItemById(
            JComboBox<IdName> comboBox,
            int id) {

        for (int i = 0; i < comboBox.getItemCount(); i++) {

            IdName item = comboBox.getItemAt(i);

            if (item.id == id) {
                comboBox.setSelectedIndex(i);
                return;
            }
        }
    }

    // LOAD FARM AND SEASON OPTIONS
    private void loadFormOptions() {

        statusLabel.setText("Loading farms and seasons...");

        new SwingWorker<Object[][], Void>() {

            @Override
            protected Object[][] doInBackground() throws Exception {

                Object[][] data = new Object[2][];

                try (Connection con = DatabaseManager.getConnection()) {

                    data[0] = readItems(
                            con,
                            "SELECT farm_id, farm_name FROM farms ORDER BY farm_id"
                    );

                    data[1] = readItems(
                            con,
                            "SELECT season_id, season_type || ' ' || year " +
                            "FROM seasons ORDER BY year, season_type, season_id"
                    );
                }

                return data;
            }

            private IdName[] readItems(
                    Connection con,
                    String sql) throws SQLException {

                List<IdName> items = new ArrayList<>();

                try (PreparedStatement ps = con.prepareStatement(sql);
                     ResultSet rs = ps.executeQuery()) {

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

                    farmBox.removeAllItems();

                    for (IdName farm : (IdName[]) data[0]) {
                        farmBox.addItem(farm);
                    }

                    seasonBox.removeAllItems();

                    seasonBox.addItem(
                            new IdName(0, "Not assigned")
                    );

                    for (IdName season : (IdName[]) data[1]) {
                        seasonBox.addItem(season);
                    }

                    statusLabel.setText(
                            "Farm and season options loaded."
                    );

                } catch (Exception e) {

                    showMessage(
                            "Could not load farm and season options: " +
                            getErrorMessage(e)
                    );
                }
            }

        }.execute();
    }

    // LOAD ALL CROP RECORDS
    private void refreshTable() {

        statusLabel.setText("Loading crop records...");

        new SwingWorker<List<Object[]>, Void>() {

            @Override
            protected List<Object[]> doInBackground()
                    throws Exception {

                List<Object[]> rows = new ArrayList<>();

                String sql =
                        "SELECT c.crop_id, c.crop_name, f.farm_name, " +
                        "COALESCE(s.season_type || ' ' || s.year, 'Not assigned') AS season_name, " +
                        "c.cultivated_area, c.water_requirement_per_acre, " +
                        "c.fertilizer_requirement_per_acre, c.actual_water_used, " +
                        "c.actual_fertilizer_used, c.growth_stage, c.harvest_quantity, " +
                        "c.farm_id, c.season_id " +
                        "FROM crops c " +
                        "JOIN farms f ON c.farm_id = f.farm_id " +
                        "LEFT JOIN seasons s ON c.season_id = s.season_id " +
                        "ORDER BY c.crop_id";

                try (Connection con = DatabaseManager.getConnection();
                     PreparedStatement ps = con.prepareStatement(sql);
                     ResultSet rs = ps.executeQuery()) {

                    while (rs.next()) {

                        int seasonId = rs.getInt("season_id");

                        Object storedSeasonId = rs.wasNull()
                                ? null : seasonId;

                        rows.add(new Object[]{
                                rs.getInt("crop_id"),
                                rs.getString("crop_name"),
                                rs.getString("farm_name"),
                                rs.getString("season_name"),
                                rs.getDouble("cultivated_area"),
                                rs.getDouble("water_requirement_per_acre"),
                                rs.getDouble("fertilizer_requirement_per_acre"),
                                rs.getDouble("actual_water_used"),
                                rs.getDouble("actual_fertilizer_used"),
                                rs.getString("growth_stage"),
                                rs.getDouble("harvest_quantity"),
                                rs.getInt("farm_id"),
                                storedSeasonId
                        });
                    }
                }

                return rows;
            }

            @Override
            protected void done() {

                try {

                    List<Object[]> rows = get();

                    tableModel.setRowCount(0);

                    for (Object[] row : rows) {
                        tableModel.addRow(row);
                    }

                    selectedCropId = -1;

                    updateButton.setEnabled(false);
                    deleteButton.setEnabled(false);

                    statusLabel.setText(
                            "Crop records loaded: " + rows.size()
                    );

                } catch (Exception e) {

                    showMessage(
                            "Could not load crop records: " +
                            getErrorMessage(e)
                    );
                }
            }

        }.execute();
    }

    // VALIDATE POSITIVE NUMBERS
    private double readPositiveNumber(
            JTextField field,
            String fieldName) {

        double value;

        try {

            value = Double.parseDouble(
                    field.getText().trim()
            );

        } catch (NumberFormatException e) {

            throw new IllegalArgumentException(
                    "Enter a valid numeric value for " + fieldName + "."
            );
        }

        if (!Double.isFinite(value) || value <= 0) {

            throw new IllegalArgumentException(
                    fieldName + " must be greater than zero."
            );
        }

        return value;
    }

    // CLEAR FORM
    private void clearForm() {

        cropNameField.setText("");
        cropAreaField.setText("");
        waterRequirementField.setText("");
        fertilizerRequirementField.setText("");

        selectedCropId = -1;

        cropTable.clearSelection();

        updateButton.setEnabled(false);
        deleteButton.setEnabled(false);

        if (farmBox.getItemCount() > 0) {
            farmBox.setSelectedIndex(0);
        }

        if (seasonBox.getItemCount() > 0) {
            seasonBox.setSelectedIndex(0);
        }

        statusLabel.setText("Form cleared.");
    }

    // EXECUTE DATABASE OPERATIONS IN BACKGROUND
    private void executeTask(
            String message,
            Callable<String> task) {

        registerButton.setEnabled(false);
        updateButton.setEnabled(false);
        deleteButton.setEnabled(false);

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

                    clearForm();

                    loadFormOptions();
                    refreshTable();

                    if (onDataChanged != null) {
                        onDataChanged.run();
                    }

                    statusLabel.setText(result);

                    JOptionPane.showMessageDialog(
                            CropManagementPanel.this,
                            result,
                            "Crop Management",
                            JOptionPane.INFORMATION_MESSAGE
                    );

                } catch (Exception e) {

                    statusLabel.setText("Operation failed.");

                    showMessage(getErrorMessage(e));

                    refreshTable();
                }

                registerButton.setEnabled(true);

                updateButton.setEnabled(
                        selectedCropId != -1
                );

                deleteButton.setEnabled(
                        selectedCropId != -1
                );
            }

        }.execute();
    }

    // EXTRACT ERROR MESSAGE
    private String getErrorMessage(Exception e) {

        Throwable cause = e;

        while (cause.getCause() != null) {
            cause = cause.getCause();
        }

        return cause.getMessage() == null
                ? "An unexpected error occurred."
                : cause.getMessage();
    }

    // DISPLAY ERROR MESSAGE
    private void showMessage(String message) {

        JOptionPane.showMessageDialog(
                this,
                message,
                "Crop Management",
                JOptionPane.ERROR_MESSAGE
        );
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
}
