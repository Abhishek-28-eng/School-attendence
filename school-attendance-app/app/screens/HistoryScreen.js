import React, { useState, useContext, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "@react-navigation/native";
import { AuthContext } from "../context/AuthContext";
import axios from "../api/axios";

export default function HistoryScreen() {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0 });

  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [user])
  );

  const fetchHistory = async () => {
    try {
      const res = await axios.get("/teacher/history");
      const myRecords = res.data;

      // Sort by date descending just in case, though backend sorts it too
      myRecords.sort((a, b) => new Date(b.date) - new Date(a.date));
      setData(myRecords);

      // Calculate stats
      const present = myRecords.filter(
        (r) => r.status?.toUpperCase() === "PRESENT"
      ).length;
      const absent = myRecords.filter(
        (r) => r.status?.toUpperCase() === "ABSENT"
      ).length;
      setStats({ total: myRecords.length, present, absent });
    } catch (error) {
      console.log("History fetch error:", error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory();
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
          <Text style={[styles.month, { color: isPresent ? "#16a34a" : "#ef4444" }]}>{month}</Text>
        </View>

        {/* Details */}
        <View style={styles.cardDetails}>
          <View style={styles.cardRow}>
            <Ionicons
              name={isPresent ? "checkmark-circle" : "close-circle"}
              size={20}
              color={isPresent ? "#16a34a" : "#ef4444"}
            />
            <Text
              style={[styles.statusText, { color: isPresent ? "#16a34a" : "#ef4444" }]}
            >
              {isPresent ? "Present" : "Absent"}
            </Text>
          </View>

          {item.checkInTime && (
            <View style={styles.cardRow}>
              <Ionicons name="time-outline" size={14} color="#64748b" />
              <Text style={styles.subDetailText}>
                Check-in: {item.checkInTime}
              </Text>
            </View>
          )}

          {item.latitude && item.longitude && (
            <View style={styles.cardRow}>
              <Ionicons name="location-outline" size={14} color="#64748b" />
              <Text style={styles.subDetailText}>
                {parseFloat(item.latitude).toFixed(4)}, {parseFloat(item.longitude).toFixed(4)}
              </Text>
            </View>
          )}
        </View>

        {/* Status indicator strip */}
        <View
          style={[
            styles.statusStrip,
            { backgroundColor: isPresent ? "#16a34a" : "#ef4444" },
          ]}
        />
      </View>
    );
  };

  const renderHeader = () => (
    <View>
      <LinearGradient
        colors={["#0f172a", "#1e293b", "#334155"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.headerTitle}>My Attendance</Text>
        <Text style={styles.headerSubtitle}>Your full attendance history</Text>
      </LinearGradient>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={[styles.statBox, { borderColor: "#3b82f6" }]}>
          <Text style={[styles.statNum, { color: "#3b82f6" }]}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={[styles.statBox, { borderColor: "#16a34a" }]}>
          <Text style={[styles.statNum, { color: "#16a34a" }]}>{stats.present}</Text>
          <Text style={styles.statLabel}>Present</Text>
        </View>
        <View style={[styles.statBox, { borderColor: "#ef4444" }]}>
          <Text style={[styles.statNum, { color: "#ef4444" }]}>{stats.absent}</Text>
          <Text style={styles.statLabel}>Absent</Text>
        </View>
        <View style={[styles.statBox, { borderColor: "#f59e0b" }]}>
          <Text style={[styles.statNum, { color: "#f59e0b" }]}>
            {stats.total > 0
              ? Math.round((stats.present / stats.total) * 100)
              : 0}%
          </Text>
          <Text style={styles.statLabel}>Rate</Text>
        </View>
      </View>

      <Text style={styles.listTitle}>
        📋 Records ({data.length})
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={{ marginTop: 12, color: "#64748b" }}>Loading history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#3b82f6"]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={60} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>No Records Found</Text>
            <Text style={styles.empty}>Your attendance history will appear here.</Text>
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
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#94a3b8",
    fontWeight: "500",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: -20,
    marginHorizontal: 20,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    borderRightWidth: 1,
    borderColor: "#e2e8f0",
    paddingHorizontal: 4,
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
  listTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    marginHorizontal: 20,
    marginBottom: 12,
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
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    overflow: "hidden",
  },
  dateBadge: {
    width: 58,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  dayName: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  dayNum: {
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 26,
  },
  month: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  cardDetails: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 5,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusText: {
    fontSize: 15,
    fontWeight: "700",
  },
  subDetailText: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
  statusStrip: {
    width: 4,
    alignSelf: "stretch",
  },
  loaderContainer: {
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
  empty: {
    textAlign: "center",
    color: "#94a3b8",
    fontSize: 14,
    lineHeight: 20,
  },
});