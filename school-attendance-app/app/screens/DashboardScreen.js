import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";

export default function DashboardScreen({ navigation }) {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Dashboard</Text>
      <Text style={styles.subHeader}>Welcome to Attendance System</Text>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          
          <Text style={styles.statLabel}>Attendance Rate</Text>
        </View>

        <View style={styles.statCard}>
          
          <Text style={styles.statLabel}>Students</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => navigation.navigate("Attendance")}
      >
        <Text style={styles.actionTitle}> Mark Attendance</Text>
        <Text style={styles.actionSubtitle}>
          Mark today’s attendance using location
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => navigation.navigate("History")}
      >
        <Text style={styles.actionTitle}> View History</Text>
        <Text style={styles.actionSubtitle}>
          See past attendance records
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => navigation.navigate("Profile")}
      >
        <Text style={styles.actionTitle}>👤 Profile</Text>
        <Text style={styles.actionSubtitle}>
          Manage account and logout
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f6f9",
    padding: 20,
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
  },
  subHeader: {
    color: "#666",
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  statCard: {
    backgroundColor: "#fff",
    flex: 1,
    padding: 20,
    borderRadius: 15,
    marginRight: 10,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#2563eb",
  },
  statLabel: {
    marginTop: 5,
    color: "#666",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  actionCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  actionSubtitle: {
    color: "#666",
    marginTop: 5,
  },
});