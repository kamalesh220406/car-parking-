import javax.swing.*;
import javax.swing.border.EmptyBorder;
import javax.swing.border.LineBorder;
import javax.swing.table.DefaultTableCellRenderer;
import javax.swing.table.DefaultTableModel;
import javax.swing.table.JTableHeader;
import java.awt.*;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.sql.SQLException;
import java.util.List;
import java.util.Map;

public class ParkingApp extends JFrame {
    
    // Theme Colors
    private static final Color COLOR_BG = new Color(243, 244, 246);      // Light gray
    private static final Color COLOR_CARD = Color.WHITE;
    private static final Color COLOR_PRIMARY = new Color(37, 99, 235);    // Premium Blue
    private static final Color COLOR_PRIMARY_HOVER = new Color(29, 78, 216);
    private static final Color COLOR_SUCCESS = new Color(16, 185, 129);  // Emerald Green
    private static final Color COLOR_DANGER = new Color(239, 68, 68);    // Rose Red
    private static final Color COLOR_TEXT = new Color(17, 24, 39);        // Dark Charcoal
    private static final Color COLOR_TEXT_MUTED = new Color(107, 114, 128); // Muted Gray
    private static final Color COLOR_BORDER = new Color(229, 231, 235);  // Light border

    private JTextField txtCarNumber;
    private JTextField txtOwnerName;
    private JTextField txtCarModel;
    private JTextField txtColor;
    
    private JPanel panelSlotsGrid;
    private JTable tableRecords;
    private DefaultTableModel tableModel;
    private JLabel lblStatusSummary;

    public ParkingApp() {
        setTitle("AutoPark - Premium Car Parking Management System");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(1100, 700);
        setLocationRelativeTo(null);
        getContentPane().setBackground(COLOR_BG);
        setLayout(new BorderLayout(15, 15));

        // Initialize Database
        DatabaseManager.initializeDatabase();

        // 1. Title/Header Panel
        JPanel panelHeader = createHeaderPanel();
        add(panelHeader, BorderLayout.NORTH);

        // 2. Left Panel: Car details entry
        JPanel panelLeft = createLeftFormPanel();
        add(panelLeft, BorderLayout.WEST);

        // 3. Center Panel: Split into slots grid (top) and active table (bottom)
        JPanel panelCenter = createCenterDashboardPanel();
        add(panelCenter, BorderLayout.CENTER);

        // Refresh UI with initial data
        refreshData();
    }

    private JPanel createHeaderPanel() {
        JPanel panel = new JPanel(new BorderLayout());
        panel.setBackground(COLOR_PRIMARY);
        panel.setBorder(new EmptyBorder(15, 25, 15, 25));

        JLabel title = new JLabel("AutoPark Manager");
        title.setFont(new Font("Segoe UI", Font.BOLD, 22));
        title.setForeground(Color.WHITE);
        panel.add(title, BorderLayout.WEST);

        lblStatusSummary = new JLabel("Loading system status...");
        lblStatusSummary.setFont(new Font("Segoe UI", Font.PLAIN, 14));
        lblStatusSummary.setForeground(new Color(219, 234, 254));
        panel.add(lblStatusSummary, BorderLayout.EAST);

        return panel;
    }

    private JPanel createLeftFormPanel() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBackground(COLOR_CARD);
        panel.setBorder(BorderFactory.createCompoundBorder(
                new LineBorder(COLOR_BORDER, 1),
                new EmptyBorder(25, 20, 25, 20)
        ));
        panel.setPreferredSize(new Dimension(320, 0));

        JLabel lblTitle = new JLabel("Park a New Car");
        lblTitle.setFont(new Font("Segoe UI", Font.BOLD, 18));
        lblTitle.setForeground(COLOR_TEXT);
        lblTitle.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(lblTitle);
        panel.add(Box.createVerticalStrut(20));

        // Form Fields
        txtCarNumber = createFormField(panel, "Car Registration Number (e.g. KA-01-HH-1234)");
        txtOwnerName = createFormField(panel, "Owner Name");
        txtCarModel = createFormField(panel, "Car Model (e.g. Tesla Model 3)");
        txtColor = createFormField(panel, "Car Color");

        // Action Button
        JButton btnPark = new JButton("Allocate Slot & Park");
        btnPark.setFont(new Font("Segoe UI", Font.BOLD, 14));
        btnPark.setForeground(Color.WHITE);
        btnPark.setBackground(COLOR_PRIMARY);
        btnPark.setFocusPainted(false);
        btnPark.setBorderPainted(false);
        btnPark.setPreferredSize(new Dimension(280, 45));
        btnPark.setMaximumSize(new Dimension(280, 45));
        btnPark.setAlignmentX(Component.LEFT_ALIGNMENT);
        btnPark.setCursor(new Cursor(Cursor.HAND_CURSOR));

        btnPark.addMouseListener(new MouseAdapter() {
            @Override
            public void mouseEntered(MouseEvent e) {
                btnPark.setBackground(COLOR_PRIMARY_HOVER);
            }
            @Override
            public void mouseExited(MouseEvent e) {
                btnPark.setBackground(COLOR_PRIMARY);
            }
        });

        btnPark.addActionListener(e -> handleParkingAllocation());

        panel.add(Box.createVerticalStrut(15));
        panel.add(btnPark);

        // Footer note
        panel.add(Box.createVerticalGlue());
        JLabel lblNote = new JLabel("<html><body style='width: 220px;'>Slots are allocated automatically to avoid conflicts. Double-allocations are prevented at database transaction level.</body></html>");
        lblNote.setFont(new Font("Segoe UI", Font.ITALIC, 11));
        lblNote.setForeground(COLOR_TEXT_MUTED);
        lblNote.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(lblNote);

        return panel;
    }

    private JTextField createFormField(JPanel parent, String labelText) {
        JLabel label = new JLabel(labelText);
        label.setFont(new Font("Segoe UI", Font.BOLD, 12));
        label.setForeground(COLOR_TEXT);
        label.setAlignmentX(Component.LEFT_ALIGNMENT);
        parent.add(label);
        parent.add(Box.createVerticalStrut(5));

        JTextField field = new JTextField();
        field.setFont(new Font("Segoe UI", Font.PLAIN, 14));
        field.setMaximumSize(new Dimension(280, 36));
        field.setPreferredSize(new Dimension(280, 36));
        field.setAlignmentX(Component.LEFT_ALIGNMENT);
        field.setBorder(BorderFactory.createCompoundBorder(
                new LineBorder(COLOR_BORDER, 1),
                new EmptyBorder(5, 10, 5, 10)
        ));
        parent.add(field);
        parent.add(Box.createVerticalStrut(15));
        return field;
    }

    private JPanel createCenterDashboardPanel() {
        JPanel mainPanel = new JPanel(new GridLayout(2, 1, 15, 15));
        mainPanel.setOpaque(false);

        // Top half: Slots Grid Visualizer
        JPanel panelGridWrapper = new JPanel(new BorderLayout(10, 10));
        panelGridWrapper.setBackground(COLOR_CARD);
        panelGridWrapper.setBorder(BorderFactory.createCompoundBorder(
                new LineBorder(COLOR_BORDER, 1),
                new EmptyBorder(15, 15, 15, 15)
        ));

        JLabel lblGridTitle = new JLabel("Parking Slots Layout Diagram");
        lblGridTitle.setFont(new Font("Segoe UI", Font.BOLD, 16));
        lblGridTitle.setForeground(COLOR_TEXT);
        panelGridWrapper.add(lblGridTitle, BorderLayout.NORTH);

        panelSlotsGrid = new JPanel(new GridLayout(4, 6, 8, 8)); // 4x6 grid = 24 slots
        panelSlotsGrid.setOpaque(false);
        panelGridWrapper.add(panelSlotsGrid, BorderLayout.CENTER);

        // Bottom half: Table and Unpark options
        JPanel panelTableWrapper = new JPanel(new BorderLayout(10, 10));
        panelTableWrapper.setBackground(COLOR_CARD);
        panelTableWrapper.setBorder(BorderFactory.createCompoundBorder(
                new LineBorder(COLOR_BORDER, 1),
                new EmptyBorder(15, 15, 15, 15)
        ));

        JPanel tableHeaderPanel = new JPanel(new BorderLayout());
        tableHeaderPanel.setOpaque(false);

        JLabel lblTableTitle = new JLabel("Currently Parked Vehicles");
        lblTableTitle.setFont(new Font("Segoe UI", Font.BOLD, 16));
        lblTableTitle.setForeground(COLOR_TEXT);
        tableHeaderPanel.add(lblTableTitle, BorderLayout.WEST);

        JButton btnUnpark = new JButton("Release Selected Vehicle");
        btnUnpark.setFont(new Font("Segoe UI", Font.BOLD, 12));
        btnUnpark.setForeground(Color.WHITE);
        btnUnpark.setBackground(COLOR_DANGER);
        btnUnpark.setFocusPainted(false);
        btnUnpark.setBorderPainted(false);
        btnUnpark.setCursor(new Cursor(Cursor.HAND_CURSOR));
        btnUnpark.setPreferredSize(new Dimension(180, 30));
        btnUnpark.addActionListener(e -> handleUnparking());
        tableHeaderPanel.add(btnUnpark, BorderLayout.EAST);

        panelTableWrapper.add(tableHeaderPanel, BorderLayout.NORTH);

        // Initialize Table
        String[] columns = {"Slot", "Car Number", "Owner Name", "Car Model", "Color", "Park Time"};
        tableModel = new DefaultTableModel(columns, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false;
            }
        };
        tableRecords = new JTable(tableModel);
        tableRecords.setFont(new Font("Segoe UI", Font.PLAIN, 13));
        tableRecords.setRowHeight(25);
        tableRecords.setGridColor(COLOR_BORDER);
        tableRecords.setSelectionBackground(new Color(239, 246, 255));
        tableRecords.setSelectionForeground(COLOR_PRIMARY);

        // Customize Header
        JTableHeader header = tableRecords.getTableHeader();
        header.setFont(new Font("Segoe UI", Font.BOLD, 13));
        header.setBackground(COLOR_BG);
        header.setForeground(COLOR_TEXT);
        header.setReorderingAllowed(false);

        // Alignments
        DefaultTableCellRenderer centerRenderer = new DefaultTableCellRenderer();
        centerRenderer.setHorizontalAlignment(JLabel.CENTER);
        tableRecords.getColumnModel().getColumn(0).setCellRenderer(centerRenderer);

        JScrollPane scrollPane = new JScrollPane(tableRecords);
        scrollPane.setBorder(BorderFactory.createLineBorder(COLOR_BORDER));
        panelTableWrapper.add(scrollPane, BorderLayout.CENTER);

        mainPanel.add(panelGridWrapper);
        mainPanel.add(panelTableWrapper);

        return mainPanel;
    }

    private void handleParkingAllocation() {
        String carNumber = txtCarNumber.getText();
        String ownerName = txtOwnerName.getText();
        String carModel = txtCarModel.getText();
        String color = txtColor.getText();

        if (carNumber.trim().isEmpty() || ownerName.trim().isEmpty()) {
            JOptionPane.showMessageDialog(this, 
                    "Car Number and Owner Name are mandatory fields!", 
                    "Validation Error", 
                    JOptionPane.WARNING_MESSAGE);
            return;
        }

        try {
            String allocatedSlot = DatabaseManager.allocateSlot(carNumber, ownerName, carModel, color);
            if (allocatedSlot != null) {
                JOptionPane.showMessageDialog(this, 
                        "Car Parked Successfully!\nAllocated Slot: " + allocatedSlot, 
                        "Success", 
                        JOptionPane.INFORMATION_MESSAGE);
                clearForm();
                refreshData();
            } else {
                JOptionPane.showMessageDialog(this, 
                        "Parking Full! No slots available.", 
                        "Parking Full", 
                        JOptionPane.ERROR_MESSAGE);
            }
        } catch (SQLException e) {
            JOptionPane.showMessageDialog(this, 
                    "Database Error: " + e.getMessage(), 
                    "Error", 
                    JOptionPane.ERROR_MESSAGE);
        }
    }

    private void handleUnparking() {
        int selectedRow = tableRecords.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, 
                    "Please select a parked vehicle from the table first!", 
                    "Selection Required", 
                    JOptionPane.WARNING_MESSAGE);
            return;
        }

        String slotNumber = (String) tableModel.getValueAt(selectedRow, 0);
        String carNumber = (String) tableModel.getValueAt(selectedRow, 1);

        int confirm = JOptionPane.showConfirmDialog(this, 
                "Are you sure you want to release Car " + carNumber + " from slot " + slotNumber + "?", 
                "Confirm Unparking", 
                JOptionPane.YES_NO_OPTION);

        if (confirm == JOptionPane.YES_OPTION) {
            try {
                if (DatabaseManager.unparkCar(slotNumber)) {
                    JOptionPane.showMessageDialog(this, 
                            "Vehicle released and slot " + slotNumber + " is now free.", 
                            "Success", 
                            JOptionPane.INFORMATION_MESSAGE);
                    refreshData();
                } else {
                    JOptionPane.showMessageDialog(this, 
                            "Failed to release the vehicle.", 
                            "Error", 
                            JOptionPane.ERROR_MESSAGE);
                }
            } catch (SQLException e) {
                JOptionPane.showMessageDialog(this, 
                        "Database Error: " + e.getMessage(), 
                        "Error", 
                        JOptionPane.ERROR_MESSAGE);
            }
        }
    }

    private void clearForm() {
        txtCarNumber.setText("");
        txtOwnerName.setText("");
        txtCarModel.setText("");
        txtColor.setText("");
    }

    private void refreshData() {
        try {
            // 1. Get database details
            Map<String, String> slotStatuses = DatabaseManager.getSlotStatuses();
            List<Map<String, String>> activeRecords = DatabaseManager.getActiveParkingRecords();

            // 2. Update status label
            int total = slotStatuses.size();
            int occupied = activeRecords.size();
            int available = total - occupied;
            lblStatusSummary.setText(String.format("Available: %d | Occupied: %d | Total Slots: %d", available, occupied, total));

            // 3. Rebuild Slots Grid Panel
            panelSlotsGrid.removeAll();
            for (Map.Entry<String, String> entry : slotStatuses.entrySet()) {
                String slot = entry.getKey();
                String status = entry.getValue();

                JPanel panelSlot = new JPanel(new BorderLayout(5, 5));
                panelSlot.setBorder(BorderFactory.createLineBorder(COLOR_BORDER, 1));
                
                JLabel lblSlotId = new JLabel(slot, JLabel.CENTER);
                lblSlotId.setFont(new Font("Segoe UI", Font.BOLD, 14));
                lblSlotId.setForeground(COLOR_TEXT);
                panelSlot.add(lblSlotId, BorderLayout.NORTH);

                JLabel lblStatusText = new JLabel(status, JLabel.CENTER);
                lblStatusText.setFont(new Font("Segoe UI", Font.BOLD, 10));
                
                if ("AVAILABLE".equals(status)) {
                    panelSlot.setBackground(new Color(240, 253, 244)); // ultra light green
                    lblStatusText.setForeground(COLOR_SUCCESS);
                    panelSlot.setBorder(BorderFactory.createLineBorder(new Color(187, 247, 208), 1));
                } else {
                    panelSlot.setBackground(new Color(254, 242, 242)); // ultra light red
                    lblStatusText.setForeground(COLOR_DANGER);
                    panelSlot.setBorder(BorderFactory.createLineBorder(new Color(254, 202, 202), 1));
                    
                    // Show car number if occupied
                    for (Map<String, String> record : activeRecords) {
                        if (slot.equals(record.get("slot_number"))) {
                            JLabel lblCar = new JLabel(record.get("car_number"), JLabel.CENTER);
                            lblCar.setFont(new Font("Segoe UI", Font.PLAIN, 10));
                            lblCar.setForeground(COLOR_TEXT_MUTED);
                            panelSlot.add(lblCar, BorderLayout.CENTER);
                            break;
                        }
                    }
                }
                panelSlot.add(lblStatusText, BorderLayout.SOUTH);
                panelSlotsGrid.add(panelSlot);
            }
            panelSlotsGrid.revalidate();
            panelSlotsGrid.repaint();

            // 4. Update Records Table
            tableModel.setRowCount(0);
            for (Map<String, String> record : activeRecords) {
                tableModel.addRow(new Object[]{
                        record.get("slot_number"),
                        record.get("car_number"),
                        record.get("owner_name"),
                        record.get("car_model"),
                        record.get("color"),
                        record.get("park_time")
                });
            }

        } catch (SQLException e) {
            JOptionPane.showMessageDialog(this, 
                    "Error loading parking data: " + e.getMessage(), 
                    "Database Error", 
                    JOptionPane.ERROR_MESSAGE);
        }
    }

    public static void main(String[] args) {
        // Set System Look & Feel
        try {
            UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName());
        } catch (Exception ignored) {}

        SwingUtilities.invokeLater(() -> {
            ParkingApp app = new ParkingApp();
            app.setVisible(true);
        });
    }
}
