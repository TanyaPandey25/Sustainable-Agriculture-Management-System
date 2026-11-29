
package gui;

import database.DatabaseManager;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;

public class FarmManagementPanel extends JPanel {

    private JTextField farmNameField;
    private JTextField locationField;
    private JTextField farmAreaField;

    private JTable farmTable;
    private DefaultTableModel tableModel;

    private JLabel statusLabel;

    private JButton registerButton;
    private JButton updateButton;
    private JButton deleteButton;

    private int selectedFarmId = -1;

    private final Runnable onDataChanged;

    public FarmManagementPanel(Runnable onDataChanged) {

        this.onDataChanged = onDataChanged;

        setLayout(new BorderLayout(12, 12));

        setBorder(
                BorderFactory.createEmptyBorder(20, 25, 15, 25)
        );

        add(createFormPanel(), BorderLayout.NORTH);
        add(createTablePanel(), BorderLayout.CENTER);
        add(createStatusPanel(), BorderLayout.SOUTH);

        refreshTable();
    }

    // FARM DETAILS FORM
    private JPanel createFormPanel() {

        JPanel panel = new JPanel(new GridBagLayout());

        panel.setBorder(
                BorderFactory.createTitledBorder("Farm Details")
        );

        GridBagConstraints gbc = new GridBagConstraints();

        gbc.insets = new Insets(7, 8, 7, 8);
        gbc.fill = GridBagConstraints.HORIZONTAL;

        farmNameField = new JTextField(20);
        locationField = new JTextField(20);
        farmAreaField = new JTextField(20);

        addField(panel, gbc, "Farm Name:", farmNameField, 0);
        addField(panel, gbc, "Location:", locationField, 1);
        addField(panel, gbc, "Total Area (acres):", farmAreaField, 2);

        JPanel buttons = new JPanel(
                new FlowLayout(FlowLayout.LEFT)
        );

        registerButton = new JButton("Register Farm");
        updateButton = new JButton("Update Farm");
        deleteButton = new JButton("Delete Farm");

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
        gbc.gridy = 3;
        gbc.gridwidth = 2;

        panel.add(buttons, gbc);

        registerButton.addActionListener(e -> registerFarm());

        updateButton.addActionListener(e -> updateFarm());

        deleteButton.addActionListener(e -> deleteFarm());

        clearButton.addActionListener(e -> clearForm());

        refreshButton.addActionListener(e -> refreshTable());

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

    // EXISTING FARM RECORDS TABLE
    private JPanel createTablePanel() {

        JPanel panel = new JPanel(
                new BorderLayout(5, 8)
        );

        panel.setBorder(
                BorderFactory.createTitledBorder("Registered Farms")
        );

        tableModel = new DefaultTableModel(
                new String[]{
                        "Farm ID",
                        "Farm Name",
                        "Location",
                        "Total Area (acres)"
                },
                0
        ) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false;
            }
        };

        farmTable = new JTable(tableModel);

        farmTable.setSelectionMode(
                ListSelectionModel.SINGLE_SELECTION
        );

        farmTable.setRowHeight(25);

        farmTable.getTableHeader().setReorderingAllowed(false);

        farmTable.getSelectionModel().addListSelectionListener(e -> {

            if (!e.getValueIsAdjusting()) {
                loadSelectedFarm();
            }
        });

        panel.add(
                new JScrollPane(farmTable),
                BorderLayout.CENTER
        );

        return panel;
    }

    // STATUS MESSAGE
    private JPanel createStatusPanel() {

        JPanel panel = new JPanel(
                new BorderLayout()
        );

        statusLabel = new JLabel("Loading farm records...");

        panel.add(statusLabel, BorderLayout.CENTER);

        return panel;
    }

    // REGISTER FARM
    private void registerFarm() {

        String name = farmNameField.getText().trim();

        String location = locationField.getText().trim();

        double area;

        try {

            if (name.isEmpty() || location.isEmpty()) {
                throw new IllegalArgumentException(
                        "Enter the farm name and location."
                );
            }

            area = readArea();

        } catch (IllegalArgumentException e) {

            showMessage(e.getMessage());
            return;
        }

        executeTask("Registering farm...", () -> {

            String sql =
                    "INSERT INTO farms " +
                    "(farm_name, location, total_area) " +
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
    }

    // UPDATE SELECTED FARM
    private void updateFarm() {

        if (selectedFarmId == -1) {
            showMessage("Select a farm from the table first.");
            return;
        }

        String name = farmNameField.getText().trim();

        String location = locationField.getText().trim();

        int farmId = selectedFarmId;

        double area;

        try {

            if (name.isEmpty() || location.isEmpty()) {
                throw new IllegalArgumentException(
                        "Enter the farm name and location."
                );
            }

            area = readArea();

        } catch (IllegalArgumentException e) {

            showMessage(e.getMessage());
            return;
        }

        executeTask("Updating farm...", () -> {

            String sql =
                    "UPDATE farms SET " +
                    "farm_name = ?, location = ?, total_area = ? " +
                    "WHERE farm_id = ?";

            try (Connection con = DatabaseManager.getConnection();
                 PreparedStatement ps = con.prepareStatement(sql)) {

                ps.setString(1, name);
                ps.setString(2, location);
                ps.setDouble(3, area);
                ps.setInt(4, farmId);

                int rows = ps.executeUpdate();

                if (rows == 0) {
                    throw new SQLException(
                            "The selected farm no longer exists."
                    );
                }
            }

            return "Farm updated successfully.";
        });
    }

    // DELETE SELECTED FARM
    private void deleteFarm() {

        if (selectedFarmId == -1) {
            showMessage("Select a farm from the table first.");
            return;
        }

        int choice = JOptionPane.showConfirmDialog(
                this,

                "Are you sure you want to delete this farm?\n\n" +
                "A farm with registered crops cannot be deleted.",

                "Confirm Farm Deletion",

                JOptionPane.YES_NO_OPTION,

                JOptionPane.WARNING_MESSAGE
        );

        if (choice != JOptionPane.YES_OPTION) {
            return;
        }

        int farmIdToDelete = selectedFarmId;

        executeTask("Deleting farm...", () -> {

            try (Connection con = DatabaseManager.getConnection()) {

                // CHECK WHETHER THE FARM HAS REGISTERED CROPS
                String checkSql =
                        "SELECT COUNT(*) FROM crops WHERE farm_id = ?";

                try (PreparedStatement ps =
                             con.prepareStatement(checkSql)) {

                    ps.setInt(1, farmIdToDelete);

                    try (ResultSet rs = ps.executeQuery()) {

                        if (rs.next() && rs.getInt(1) > 0) {

                            throw new IllegalStateException(
                                    "This farm has registered crops. " +
                                    "Remove or reassign those crops " +
                                    "before deleting the farm."
                            );
                        }
                    }
                }

                // DELETE FARM
                String deleteSql =
                        "DELETE FROM farms WHERE farm_id = ?";

                try (PreparedStatement ps =
                             con.prepareStatement(deleteSql)) {

                    ps.setInt(1, farmIdToDelete);

                    int rows = ps.executeUpdate();

                    if (rows == 0) {
                        throw new SQLException(
                                "The selected farm no longer exists."
                        );
                    }
                }
            }

            return "Farm deleted successfully.";
        });
    }

    // LOAD SELECTED FARM INTO FORM
    private void loadSelectedFarm() {

        int row = farmTable.getSelectedRow();

        if (row == -1) {

            selectedFarmId = -1;

            updateButton.setEnabled(false);
            deleteButton.setEnabled(false);

            return;
        }

        selectedFarmId = Integer.parseInt(
                tableModel.getValueAt(row, 0).toString()
        );

        farmNameField.setText(
                tableModel.getValueAt(row, 1).toString()
        );

        locationField.setText(
                tableModel.getValueAt(row, 2).toString()
        );

        farmAreaField.setText(
                tableModel.getValueAt(row, 3).toString()
        );

        updateButton.setEnabled(true);
        deleteButton.setEnabled(true);

        statusLabel.setText(
                "Selected farm ID: " + selectedFarmId
        );
    }

    // LOAD ALL FARM RECORDS
    private void refreshTable() {

        statusLabel.setText("Loading farm records...");

        new SwingWorker<List<Object[]>, Void>() {

            @Override
            protected List<Object[]> doInBackground()
                    throws Exception {

                List<Object[]> rows = new ArrayList<>();

                String sql =
                        "SELECT farm_id, farm_name, location, total_area " +
                        "FROM farms ORDER BY farm_id";

                try (Connection con = DatabaseManager.getConnection();
                     PreparedStatement ps = con.prepareStatement(sql);
                     ResultSet rs = ps.executeQuery()) {

                    while (rs.next()) {

                        rows.add(new Object[]{
                                rs.getInt("farm_id"),
                                rs.getString("farm_name"),
                                rs.getString("location"),
                                rs.getDouble("total_area")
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

                    selectedFarmId = -1;

                    updateButton.setEnabled(false);
                    deleteButton.setEnabled(false);

                    statusLabel.setText(
                            "Farm records loaded: " + rows.size()
                    );

                } catch (Exception e) {

                    showMessage(
                            "Could not load farm records: " +
                            getErrorMessage(e)
                    );
                }
            }

        }.execute();
    }

    // VALIDATE FARM AREA
    private double readArea() {

        double area;

        try {

            area = Double.parseDouble(
                    farmAreaField.getText().trim()
            );

        } catch (NumberFormatException e) {

            throw new IllegalArgumentException(
                    "Enter a valid numeric farm area."
            );
        }

        if (!Double.isFinite(area) || area <= 0) {

            throw new IllegalArgumentException(
                    "Farm area must be greater than zero."
            );
        }

        return area;
    }

    // CLEAR FORM
    private void clearForm() {

        farmNameField.setText("");
        locationField.setText("");
        farmAreaField.setText("");

        selectedFarmId = -1;

        farmTable.clearSelection();

        updateButton.setEnabled(false);
        deleteButton.setEnabled(false);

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

                    refreshTable();

                    if (onDataChanged != null) {
                        onDataChanged.run();
                    }

                    statusLabel.setText(result);

                    JOptionPane.showMessageDialog(
                            FarmManagementPanel.this,
                            result,
                            "Farm Management",
                            JOptionPane.INFORMATION_MESSAGE
                    );

                } catch (Exception e) {

                    statusLabel.setText("Operation failed.");

                    showMessage(getErrorMessage(e));

                    refreshTable();
                }

                registerButton.setEnabled(true);

                updateButton.setEnabled(
                        selectedFarmId != -1
                );

                deleteButton.setEnabled(
                        selectedFarmId != -1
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
                "Farm Management",
                JOptionPane.ERROR_MESSAGE
        );
    }
}
