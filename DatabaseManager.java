import java.sql.*;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class DatabaseManager {
    private static final String DB_URL = "jdbc:sqlite:parking_system.db";

    static {
        try {
            Class.forName("org.sqlite.JDBC");
        } catch (ClassNotFoundException e) {
            System.err.println("SQLite JDBC Driver not found!");
            e.printStackTrace();
        }
    }

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(DB_URL);
    }

    public static void initializeDatabase() {
        String createSlotsTable = "CREATE TABLE IF NOT EXISTS slots (" +
                "slot_number TEXT PRIMARY KEY, " +
                "status TEXT NOT NULL CHECK(status IN ('AVAILABLE', 'OCCUPIED'))" +
                ");";

        String createRecordsTable = "CREATE TABLE IF NOT EXISTS parking_records (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "car_number TEXT NOT NULL, " +
                "owner_name TEXT NOT NULL, " +
                "car_model TEXT, " +
                "color TEXT, " +
                "slot_number TEXT, " +
                "park_time TEXT, " +
                "unpark_time TEXT" +
                ");";

        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement()) {
            
            stmt.execute(createSlotsTable);
            stmt.execute(createRecordsTable);

            // Populate slots if they are empty
            ResultSet rs = stmt.executeQuery("SELECT COUNT(*) FROM slots");
            if (rs.next() && rs.getInt(1) == 0) {
                conn.setAutoCommit(false);
                String insertSlot = "INSERT INTO slots (slot_number, status) VALUES (?, 'AVAILABLE')";
                try (PreparedStatement pstmt = conn.prepareStatement(insertSlot)) {
                    for (int i = 1; i <= 24; i++) {
                        String slotName = String.format("P-%02d", i);
                        pstmt.setString(1, slotName);
                        pstmt.addBatch();
                    }
                    pstmt.executeBatch();
                    conn.commit();
                } catch (SQLException e) {
                    conn.rollback();
                    throw e;
                }
            }
        } catch (SQLException e) {
            System.err.println("Error initializing database");
            e.printStackTrace();
        }
    }

    public static synchronized String allocateSlot(String carNumber, String ownerName, String carModel, String color) throws SQLException {
        try (Connection conn = getConnection()) {
            conn.setAutoCommit(false);
            
            // 1. Find the first available slot
            String findSlotQuery = "SELECT slot_number FROM slots WHERE status = 'AVAILABLE' ORDER BY slot_number LIMIT 1";
            String allocatedSlot = null;
            try (Statement stmt = conn.createStatement();
                 ResultSet rs = stmt.executeQuery(findSlotQuery)) {
                if (rs.next()) {
                    allocatedSlot = rs.getString("slot_number");
                }
            }

            if (allocatedSlot == null) {
                conn.rollback();
                return null; // No slots available
            }

            // 2. Mark the slot as OCCUPIED
            String updateSlotQuery = "UPDATE slots SET status = 'OCCUPIED' WHERE slot_number = ?";
            try (PreparedStatement pstmt = conn.prepareStatement(updateSlotQuery)) {
                pstmt.setString(1, allocatedSlot);
                pstmt.executeUpdate();
            }

            // 3. Create a parking record
            String insertRecordQuery = "INSERT INTO parking_records (car_number, owner_name, car_model, color, slot_number, park_time) " +
                    "VALUES (?, ?, ?, ?, ?, datetime('now', 'localtime'))";
            try (PreparedStatement pstmt = conn.prepareStatement(insertRecordQuery)) {
                pstmt.setString(1, carNumber.toUpperCase().trim());
                pstmt.setString(2, ownerName.trim());
                pstmt.setString(3, carModel.trim());
                pstmt.setString(4, color.trim());
                pstmt.setString(5, allocatedSlot);
                pstmt.executeUpdate();
            }

            conn.commit();
            return allocatedSlot;
        }
    }

    public static synchronized boolean unparkCar(String slotNumber) throws SQLException {
        try (Connection conn = getConnection()) {
            conn.setAutoCommit(false);

            // 1. Update the slot status to AVAILABLE
            String updateSlotQuery = "UPDATE slots SET status = 'AVAILABLE' WHERE slot_number = ?";
            int updatedSlots = 0;
            try (PreparedStatement pstmt = conn.prepareStatement(updateSlotQuery)) {
                pstmt.setString(1, slotNumber);
                updatedSlots = pstmt.executeUpdate();
            }

            if (updatedSlots == 0) {
                conn.rollback();
                return false;
            }

            // 2. Update the record's unpark_time
            String updateRecordQuery = "UPDATE parking_records SET unpark_time = datetime('now', 'localtime') " +
                    "WHERE slot_number = ? AND unpark_time IS NULL";
            try (PreparedStatement pstmt = conn.prepareStatement(updateRecordQuery)) {
                pstmt.setString(1, slotNumber);
                pstmt.executeUpdate();
            }

            conn.commit();
            return true;
        }
    }

    public static Map<String, String> getSlotStatuses() throws SQLException {
        Map<String, String> statuses = new HashMap<>();
        String query = "SELECT slot_number, status FROM slots ORDER BY slot_number";
        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(query)) {
            while (rs.next()) {
                statuses.put(rs.getString("slot_number"), rs.getString("status"));
            }
        }
        return statuses;
    }

    public static List<Map<String, String>> getActiveParkingRecords() throws SQLException {
        List<Map<String, String>> records = new ArrayList<>();
        String query = "SELECT car_number, owner_name, car_model, color, slot_number, park_time " +
                "FROM parking_records WHERE unpark_time IS NULL ORDER BY park_time DESC";
        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(query)) {
            while (rs.next()) {
                Map<String, String> record = new HashMap<>();
                record.put("car_number", rs.getString("car_number"));
                record.put("owner_name", rs.getString("owner_name"));
                record.put("car_model", rs.getString("car_model"));
                record.put("color", rs.getString("color"));
                record.put("slot_number", rs.getString("slot_number"));
                record.put("park_time", rs.getString("park_time"));
                records.add(record);
            }
        }
        return records;
    }
}
