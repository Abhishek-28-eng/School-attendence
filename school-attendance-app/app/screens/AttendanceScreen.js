import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import * as Location from "expo-location";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import axios from "../api/axios";

const STEPS = {
  idle: { icon: "location-outline", color: "#3b82f6", bg: "#eff6ff" },
  permission: { icon: "key-outline", color: "#f59e0b", bg: "#fffbeb" },
  locating: { icon: "navigate-outline", color: "#8b5cf6", bg: "#f5f3ff" },
  marking: { icon: "cloud-upload-outline", color: "#06b6d4", bg: "#ecfeff" },
  success: { icon: "checkmark-circle", color: "#16a34a", bg: "#f0fdf4" },
  error: { icon: "close-circle", color: "#ef4444", bg: "#fef2f2" },
};

export default function AttendanceScreen() {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("idle");
  const [statusMessage, setStatusMessage] = useState("Ready to mark your attendance");
  const [checkInTime, setCheckInTime] = useState(null);
  const [locationCoords, setLocationCoords] = useState(null);

  const markAttendance = async () => {
    try {
      setLoading(true);
      setStep("permission");
      setStatusMessage("Requesting location permission...");

      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setStep("error");
        setStatusMessage("Location permission denied");
        Alert.alert("Permission Denied", "Location permission is required to mark attendance.");
        return;
      }

      setStep("locating");
      setStatusMessage("Fetching your live location...");

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const { latitude, longitude, accuracy } = location.coords;
      setLocationCoords({ latitude, longitude, accuracy });

      setStep("marking");
      setStatusMessage("Validating location & submitting...");

      const res = await axios.post("/teacher/mark-attendance", {
        latitude,
        longitude,
      });

      const attendanceData = res.data.attendance;
      setCheckInTime(attendanceData?.checkInTime || new Date().toLocaleTimeString());
      setStep("success");
      setStatusMessage("Attendance marked successfully!");
      Alert.alert("✅ Success", res.data.message || "Attendance marked successfully");

    } catch (err) {
      const message = err.response?.data?.message || "Something went wrong";
      console.log("Attendance error:", err.response?.data || err.message);
      setStep("error");
      setStatusMessage(message);
      Alert.alert("❌ Error", message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep("idle");
    setStatusMessage("Ready to mark your attendance");
    setCheckInTime(null);
    setLocationCoords(null);
  };

  const currentStep = STEPS[step] || STEPS.idle;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#0f172a", "#1e293b", "#334155"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.headerTitle}>Mark Attendance</Text>
        <Text style={styles.headerSubtitle}>
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </Text>
      </LinearGradient>

      <View style={styles.content}>
        {/* Status Card */}
        <View style={[styles.statusCard, { backgroundColor: currentStep.bg }]}>
          <View style={[styles.statusIconWrapper, { backgroundColor: currentStep.bg }]}>
            <Ionicons name={currentStep.icon} size={48} color={currentStep.color} />
          </View>
          {loading && (
            <ActivityIndicator
              size="small"
              color={currentStep.color}
              style={{ marginTop: 8 }}
            />
          )}
          <Text style={[styles.statusMessage, { color: currentStep.color }]}>
            {statusMessage}
          </Text>

          {step === "success" && checkInTime && (
            <View style={styles.checkInInfo}>
              <Ionicons name="time-outline" size={16} color="#16a34a" />
              <Text style={styles.checkInTime}>Check-in: {checkInTime}</Text>
            </View>
          )}

          {locationCoords && (
            <View style={styles.coordsRow}>
              <Ionicons name="navigate" size={14} color="#64748b" />
              <Text style={styles.coordsText}>
                {locationCoords.latitude.toFixed(5)}, {locationCoords.longitude.toFixed(5)}
              </Text>
            </View>
          )}
        </View>

        {/* Steps Indicator */}
        <View style={styles.stepsRow}>
          {["permission", "locating", "marking", "success"].map((s, i) => (
            <View key={s} style={styles.stepDot}>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      step === s
                        ? "#3b82f6"
                        : ["success"].includes(step) || (step === "success" && i < 3)
                          ? "#3b82f6"
                          : ["marking", "locating", "permission"].includes(step) && i < ["permission", "locating", "marking"].indexOf(step)
                            ? "#3b82f6"
                            : "#e2e8f0",
                  },
                ]}
              />
              {i < 3 && <View style={[styles.dotLine, { backgroundColor: "#e2e8f0" }]} />}
            </View>
          ))}
        </View>

        {/* Action Button */}
        {step !== "success" ? (
          <TouchableOpacity
            onPress={markAttendance}
            disabled={loading}
            activeOpacity={0.85}
            style={styles.buttonWrapper}
          >
            <LinearGradient
              colors={loading ? ["#94a3b8", "#94a3b8"] : ["#3b82f6", "#2563eb"]}
              style={styles.button}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="location" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.buttonText}>
                    {step === "error" ? "Try Again" : "Mark Attendance"}
                  </Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={reset} activeOpacity={0.8} style={styles.buttonWrapper}>
            <View style={styles.resetButton}>
              <Ionicons name="refresh" size={18} color="#3b82f6" style={{ marginRight: 8 }} />
              <Text style={styles.resetText}>Mark Again</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Info Cards */}
        <View style={styles.infoRow}>
          <View style={styles.infoCard}>
            <Ionicons name="shield-checkmark-outline" size={20} color="#3b82f6" />
            <Text style={styles.infoText}>Location Verified</Text>
          </View>
          <View style={styles.infoCard}>
            <Ionicons name="time-outline" size={20} color="#3b82f6" />
            <Text style={styles.infoText}>One-Time Daily</Text>
          </View>
          <View style={styles.infoCard}>
            <Ionicons name="wifi-outline" size={20} color="#3b82f6" />
            <Text style={styles.infoText}>Online Submit</Text>
          </View>
        </View>
      </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
  },
  statusCard: {
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  statusIconWrapper: {
    marginBottom: 12,
  },
  statusMessage: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 4,
  },
  checkInInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    backgroundColor: "rgba(22, 163, 74, 0.1)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
  },
  checkInTime: {
    color: "#16a34a",
    fontSize: 14,
    fontWeight: "700",
  },
  coordsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 4,
  },
  coordsText: {
    fontSize: 12,
    color: "#64748b",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },
  stepsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 28,
  },
  stepDot: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dotLine: {
    width: 30,
    height: 2,
    marginHorizontal: 4,
  },
  buttonWrapper: {
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 24,
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  button: {
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  resetButton: {
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#eff6ff",
    borderWidth: 1.5,
    borderColor: "#bfdbfe",
  },
  resetText: {
    color: "#3b82f6",
    fontSize: 16,
    fontWeight: "700",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  infoCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  infoText: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
    textAlign: "center",
  },
});