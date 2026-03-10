import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Platform,
  TextInput,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useFocusEffect } from "@react-navigation/native";
import axios from "../../api/axios";

export default function ReportsScreen() {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL"); // ALL | PRESENT | ABSENT
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0 });

  useFocusEffect(
    useCallback(() => {
      fetchReport();
    }, [])
  );

  React.useEffect(() => {
    applyFilters();
  }, [data, searchQuery, filterStatus]);

  const fetchReport = async () => {
    try {
      const res = await axios.get("/admin/report");
      const records = res.data;

      // Sort by date descending
      records.sort((a, b) => new Date(b.date) - new Date(a.date));
      setData(records);

      // Stats
      const present = records.filter((r) => r.status?.toUpperCase() === "PRESENT").length;
      const absent = records.filter((r) => r.status?.toUpperCase() === "ABSENT").length;
      setStats({ total: records.length, present, absent });
    } catch (error) {
      console.log("Report error:", error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const applyFilters = () => {
    let result = [...data];

    if (filterStatus !== "ALL") {
      result = result.filter((r) => r.status?.toUpperCase() === filterStatus);
    }

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.Teacher?.name?.toLowerCase().includes(q) ||
          r.Teacher?.email?.toLowerCase().includes(q) ||
          r.date?.includes(q)
      );
    }

    setFilteredData(result);
  };

  const downloadCSV = async () => {
    try {
      const res = await axios.get("/admin/export");
      const csvString = res.data;

      const fileUri = FileSystem.documentDirectory + "attendance_report.csv";
      await FileSystem.writeAsStringAsync(fileUri, csvString);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: "text/csv",
          dialogTitle: "Download Attendance Report",
        });
      } else {
        Alert.alert("Error", "Sharing is not available on this device.");
      }
    } catch (error) {
      console.log("Export error:", error.message);
      Alert.alert("Error", "Failed to download report.");
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchReport();
  };

  const renderItem = ({ item }) => {
    const isPresent = item.status?.toUpperCase() === "PRESENT";
    const dateObj = new Date(item.date);
    const dayName = dateObj.toLocaleDateString("en-US", { weekday: "short" });
    const dayNum = dateObj.getDate();
    const month = dateObj.toLocaleDateString("en-US", { month: "short" });

    return (
      <View style={styles.card}>
        {/* Date Badge */}
        <View style={[styles.dateBadge, { backgroundColor: isPresent ? "#f0fdf4" : "#fef2f2" }]}>
          <Text style={[styles.dayName, { color: isPresent ? "#16a34a" : "#ef4444" }]}>{dayName}</Text>
          <Text style={[styles.dayNum, { color: isPresent ? "#16a34a" : "#ef4444" }]}>{dayNum}</Text>
          <Text style={[styles.monthText, { color: isPresent ? "#16a34a" : "#ef4444" }]}>{month}</Text>
        </View>

        {/* Info */}
        <View style={styles.cardInfo}>
          <Text style={styles.teacherName} numberOfLines={1}>
            {item.Teacher?.name || "Unknown Teacher"}
          </Text>
          <Text style={styles.teacherEmail} numberOfLines={1}>
            {item.Teacher?.email || ""}
          </Text>

          <View style={styles.detailRow}>
            {item.checkInTime && (
              <View style={styles.detailChip}>
                <Ionicons name="time-outline" size={12} color="#64748b" />
                <Text style={styles.detailChipText}>{item.checkInTime}</Text>
              </View>
            )}
            {item.latitude && (
              <View style={styles.detailChip}>
                <Ionicons name="location-outline" size={12} color="#64748b" />
                <Text style={styles.detailChipText}>
                  {parseFloat(item.latitude).toFixed(3)}, {parseFloat(item.longitude).toFixed(3)}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Status */}
        <View style={[styles.statusBadge, { backgroundColor: isPresent ? "#dcfce7" : "#fee2e2" }]}>
          <Ionicons
            name={isPresent ? "checkmark-circle" : "close-circle"}
            size={14}
            color={isPresent ? "#16a34a" : "#ef4444"}
          />
          <Text style={[styles.statusText, { color: isPresent ? "#16a34a" : "#ef4444" }]}>
            {isPresent ? "Present" : "Absent"}
          </Text>
        </View>
      </View>
    );
  };

  const renderHeader = () => (
    <View>
      <LinearGradient
        colors={["#14532d", "#166534", "#15803d"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerTopRow}>
          <View>
            <Text style={styles.headerTitle}>Attendance Reports</Text>
            <Text style={styles.headerSubtitle}>All teacher attendance records</Text>
          </View>
          <TouchableOpacity onPress={downloadCSV} style={styles.exportBtn}>
            <Ionicons name="download-outline" size={20} color="#16a34a" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Stats */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: "#3b82f6" }]}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: "#16a34a" }]}>{stats.present}</Text>
          <Text style={styles.statLabel}>Present</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: "#ef4444" }]}>{stats.absent}</Text>
          <Text style={styles.statLabel}>Absent</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: "#f59e0b" }]}>
            {stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0}%
          </Text>
          <Text style={styles.statLabel}>Rate</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color="#94a3b8" />
        <TextInput
          placeholder="Search by name, email, or date..."
          placeholderTextColor="#94a3b8"
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Ionicons name="close-circle" size={18} color="#94a3b8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterRow}>
        {["ALL", "PRESENT", "ABSENT"].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filterStatus === f && styles.filterBtnActive]}
            onPress={() => setFilterStatus(f)}
          >
            <Text
              style={[
                styles.filterBtnText,
                filterStatus === f && styles.filterBtnTextActive,
              ]}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.resultCount}>
        Showing {filteredData.length} of {data.length} records
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#16a34a" />
        <Text style={{ marginTop: 12, color: "#64748b" }}>Loading reports...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#16a34a"]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="stats-chart-outline" size={60} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>No Records Found</Text>
            <Text style={styles.emptyText}>
              {searchQuery || filterStatus !== "ALL"
                ? "Try changing your search or filter."
                : "Attendance records will appear here."}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    paddingTop: Platform.OS === "ios" ? 60 : 40,
    paddingBottom: 40,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 0,
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  exportBtn: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#bbf7d0",
    fontWeight: "500",
  },
  statsBar: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: -20,
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statNum: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "600",
  },
  statDivider: {
    width: 1,
    backgroundColor: "#f1f5f9",
    marginVertical: 4,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#0f172a",
    fontWeight: "500",
  },
  filterRow: {
    flexDirection: "row",
    marginHorizontal: 20,
    gap: 8,
    marginBottom: 16,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#fff",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
  },
  filterBtnActive: {
    backgroundColor: "#0f172a",
    borderColor: "#0f172a",
  },
  filterBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#64748b",
  },
  filterBtnTextActive: {
    color: "#fff",
  },
  resultCount: {
    fontSize: 13,
    color: "#94a3b8",
    fontWeight: "500",
    marginHorizontal: 24,
    marginBottom: 10,
  },
  listContent: {
    paddingBottom: 30,
  },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    gap: 12,
  },
  dateBadge: {
    width: 52,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 14,
  },
  dayName: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  dayNum: {
    fontSize: 20,
    fontWeight: "800",
    lineHeight: 24,
  },
  monthText: {
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  cardInfo: {
    flex: 1,
  },
  teacherName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 2,
  },
  teacherEmail: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 6,
  },
  detailRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  detailChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  detailChipText: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "500",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  emptyContainer: {
    alignItems: "center",
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#334155",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    textAlign: "center",
    color: "#94a3b8",
    fontSize: 14,
    lineHeight: 20,
  },
});