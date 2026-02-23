import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import axios from "../../api/axios";

export default function AddTeacherScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [schools, setSchools] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSchools();
  }, []);

  const fetchSchools = async () => {
    try {
      const res = await axios.get("/admin/schools");
      setSchools(res.data);
    } catch (error) {
      Alert.alert("Error", "Failed to load schools");
    }
  };

  const addTeacher = async () => {
    if (!name || !email || !password || !selectedSchool) {
      Alert.alert("Error", "Please fill all fields and select school");
      return;
    }

    try {
      setLoading(true);

      await axios.post("/admin/teacher", {
        name,
        email,
        password,
        schoolId: selectedSchool,
        roleId: 2,
      });

      Alert.alert("Success", "Teacher added successfully");

      setName("");
      setEmail("");
      setPassword("");
      setSelectedSchool(null);
    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to add teacher"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Add Teacher</Text>

        <TextInput
          placeholder="Full Name"
          style={styles.input}
          value={name}
          onChangeText={setName}
        />

        <TextInput
          placeholder="Email Address"
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          placeholder="Password"
          style={styles.input}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Text style={{ marginBottom: 5 }}>Select School</Text>

        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={selectedSchool}
            onValueChange={(itemValue) => setSelectedSchool(itemValue)}
          >
            <Picker.Item label="Select School" value={null} />
            {schools.map((school) => (
              <Picker.Item
                key={school.id}
                label={school.name}
                value={school.id}
              />
            ))}
          </Picker>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={addTeacher}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Create Teacher</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f6f9",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#fff",
    padding: 25,
    borderRadius: 20,
    elevation: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#f1f3f6",
    padding: 14,
    borderRadius: 12,
    marginBottom: 15,
    fontSize: 15,
  },
  pickerWrapper: {
    backgroundColor: "#f1f3f6",
    borderRadius: 12,
    marginBottom: 15,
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