import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

export default function WelcomeScreenOne({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>📘</Text>
      <Text style={styles.title}>School Attendance System</Text>
      <Text style={styles.subtitle}>
        Smart. Secure. Location-based attendance.
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("WelcomeTwo")}
      >
        <Text style={styles.buttonText}>Next</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  logo: {
    fontSize: 60,
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#e0e7ff",
    marginTop: 10,
    textAlign: "center",
  },
  button: {
    marginTop: 40,
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
  },
  buttonText: {
    color: "#2563eb",
    fontWeight: "bold",
    fontSize: 16,
  },
});