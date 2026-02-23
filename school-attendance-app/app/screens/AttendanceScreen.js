import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as Location from "expo-location";
import axios from "../api/axios";

export default function AttendanceScreen() {
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Not marked yet");

  const markAttendance = async () => {
    try {
      setLoading(true);
      setStatusMessage("Requesting location permission...");

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is required");
        setLoading(false);
        return;
      }

      setStatusMessage("Fetching live location...");

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const { latitude, longitude, accuracy } = location.coords;

      console.log("Latitude:", latitude);
      console.log("Longitude:", longitude);
      console.log("Accuracy:", accuracy);

      setStatusMessage("Validating location & marking attendance...");

      await axios.post("/teacher/mark-attendance", {
        latitude,
        longitude,
      });

      setStatusMessage("Attendance marked successfully ✅");
      Alert.alert("Success", "Attendance marked successfully");

    } catch (err) {
      console.log("Error:", err.response?.data || err.message);

      setStatusMessage("Failed to mark attendance ❌");

      Alert.alert(
        "Error",
        err.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mark Attendance</Text>

      <View style={styles.card}>
        <Text style={styles.statusLabel}>Status</Text>
        <Text style={styles.statusMessage}>{statusMessage}</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={markAttendance}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Mark Attendance</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f6f9",
    padding: 20,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#fff",
    padding: 25,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 15,
    elevation: 6,
  },
  statusLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  statusMessage: {
    fontSize: 16,
    marginBottom: 25,
    fontWeight: "500",
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});