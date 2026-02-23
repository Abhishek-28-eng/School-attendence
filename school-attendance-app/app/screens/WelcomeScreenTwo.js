import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

export default function WelcomeScreenTwo({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Why Choose Us?</Text>

      <View style={styles.featureBox}>
        <Text style={styles.feature}>📍 GPS-Based Attendance</Text>
        <Text style={styles.feature}>📊 Real-Time Reports</Text>
        <Text style={styles.feature}>🔐 Secure Role-Based Access</Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Login")}
      >
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f6f9",
    justifyContent: "center",
    padding: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
  },
  featureBox: {
    marginBottom: 40,
  },
  feature: {
    fontSize: 16,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});