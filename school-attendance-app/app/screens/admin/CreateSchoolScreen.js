import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import axios from "../../api/axios";

export default function CreateSchoolScreen() {
  const [name, setName] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [radius, setRadius] = useState("200");
  const [loading, setLoading] = useState(false);

  const createSchool = async () => {
    if (!name || !latitude || !longitude) {
      Alert.alert("Validation Error", "School name, latitude, and longitude are required.");
      return;
    }

    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);
    const rad = parseInt(radius) || 200;

    if (isNaN(lat) || isNaN(lon)) {
      Alert.alert("Invalid Input", "Please enter valid numeric coordinates.");
      return;
    }

    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      Alert.alert("Invalid Coordinates", "Latitude must be -90 to 90, Longitude must be -180 to 180.");
      return;
    }

    try {
      setLoading(true);

      await axios.post("/admin/school", {
        name: name.trim(),
        latitude: lat,
        longitude: lon,
        radius: rad,
      });

      Alert.alert("✅ Success", `School "${name}" created successfully!`);

      setName("");
      setLatitude("");
      setLongitude("");
      setRadius("200");
    } catch (error) {
      Alert.alert(
        "❌ Error",
        error.response?.data?.message || "Failed to create school"
      );
    } finally {
      setLoading(false);
    }
  };

  const InputField = ({ label, icon, placeholder, value, onChangeText, keyboardType, hint }) => (
    <View style={styles.fieldWrapper}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputWrapper}>
        <View style={styles.inputIcon}>
          <Ionicons name={icon} size={18} color="#64748b" />
        </View>
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType || "default"}
        />
      </View>
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#14532d", "#166534", "#15803d"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.headerTitle}>Create School</Text>
        <Text style={styles.headerSubtitle}>Register a new school with GPS location</Text>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIconWrapper}>
              <Ionicons name="business" size={24} color="#16a34a" />
            </View>
            <Text style={styles.cardTitle}>School Details</Text>
          </View>

          <InputField
            label="School Name *"
            icon="business-outline"
            placeholder="e.g. Greenwood High School"
            value={name}
            onChangeText={setName}
          />

          <View style={styles.divider} />
          <Text style={styles.sectionLabel}>GPS Location</Text>

          <InputField
            label="Latitude *"
            icon="navigate-outline"
            placeholder="e.g. 19.0760"
            value={latitude}
            onChangeText={setLatitude}
            keyboardType="numeric"
            hint="Range: -90 to 90"
          />

          <InputField
            label="Longitude *"
            icon="navigate-circle-outline"
            placeholder="e.g. 72.8777"
            value={longitude}
            onChangeText={setLongitude}
            keyboardType="numeric"
            hint="Range: -180 to 180"
          />

          <InputField
            label="Attendance Radius (meters)"
            icon="resize-outline"
            placeholder="e.g. 200"
            value={radius}
            onChangeText={setRadius}
            keyboardType="numeric"
            hint="Teacher must be within this distance to mark attendance (default: 200m)"
          />
        </View>

        {/* Tip Card */}
        <View style={styles.tipCard}>
          <Ionicons name="information-circle-outline" size={22} color="#3b82f6" />
          <Text style={styles.tipText}>
            Tip: Use Google Maps to get precise coordinates. Tap on the school location and copy the coordinates.
          </Text>
        </View>

        <TouchableOpacity
          onPress={createSchool}
          disabled={loading}
          activeOpacity={0.85}
          style={styles.buttonWrapper}
        >
          <LinearGradient
            colors={loading ? ["#94a3b8", "#94a3b8"] : ["#16a34a", "#15803d"]}
            style={styles.button}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="add-circle-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.buttonText}>Create School</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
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
    color: "#bbf7d0",
    fontWeight: "500",
  },
  scrollView: {
    flex: 1,
    marginTop: -20,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 12,
  },
  cardIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#dcfce7",
    justifyContent: "center",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginVertical: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#64748b",
    marginBottom: 14,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  fieldWrapper: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    overflow: "hidden",
  },
  inputIcon: {
    padding: 13,
    backgroundColor: "#f1f5f9",
    borderRightWidth: 1,
    borderRightColor: "#e2e8f0",
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#0f172a",
    fontWeight: "500",
  },
  hint: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 5,
    marginLeft: 4,
    fontStyle: "italic",
  },
  tipCard: {
    flexDirection: "row",
    backgroundColor: "#eff6ff",
    borderRadius: 16,
    padding: 16,
    gap: 12,
    alignItems: "flex-start",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: "#3b82f6",
    lineHeight: 20,
    fontWeight: "500",
  },
  buttonWrapper: {
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#16a34a",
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
});