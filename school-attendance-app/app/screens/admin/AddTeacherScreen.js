import React, { useState, useEffect } from "react";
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
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import axios from "../../api/axios";

export default function AddTeacherScreen() {
  // Basic Info
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [employeeId, setEmployeeId] = useState("");

  // Professional Info
  const [gender, setGender] = useState("MALE");
  const [subject, setSubject] = useState("");
  const [department, setDepartment] = useState("");
  const [qualification, setQualification] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [joiningDate, setJoiningDate] = useState("");

  // School
  const [schools, setSchools] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(null);

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchSchools();
  }, []);

  const fetchSchools = async () => {
    try {
      const res = await axios.get("/admin/schools");
      setSchools(res.data);
      if (res.data.length > 0) setSelectedSchool(res.data[0].id);
    } catch (error) {
      Alert.alert("Error", "Failed to load schools. Please check connection.");
    }
  };

  const addTeacher = async () => {
    if (!name || !email || !password || !selectedSchool) {
      Alert.alert("Validation Error", "Name, email, password, and school are required.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Weak Password", "Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      await axios.post("/admin/teacher", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim() || undefined,
        employeeId: employeeId.trim() || undefined,
        gender,
        subject: subject.trim() || undefined,
        department: department.trim() || undefined,
        qualification: qualification.trim() || undefined,
        experienceYears: experienceYears ? parseInt(experienceYears) : undefined,
        joiningDate: joiningDate.trim() || undefined,
        schoolId: selectedSchool,
        roleId: 2, // Teacher role
      });

      Alert.alert("✅ Success", `Teacher "${name}" added successfully!`);

      // Reset form
      setName("");
      setEmail("");
      setPassword("");
      setPhone("");
      setEmployeeId("");
      setGender("MALE");
      setSubject("");
      setDepartment("");
      setQualification("");
      setExperienceYears("");
      setJoiningDate("");
      setSelectedSchool(schools.length > 0 ? schools[0].id : null);
    } catch (error) {
      Alert.alert(
        "❌ Error",
        error.response?.data?.message || "Failed to add teacher"
      );
    } finally {
      setLoading(false);
    }
  };

  const InputField = ({ label, icon, placeholder, value, onChangeText, keyboardType, secureTextEntry, rightElement }) => (
    <View style={styles.fieldWrapper}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputWrapper}>
        <View style={styles.inputIcon}>
          <Ionicons name={icon} size={16} color="#64748b" />
        </View>
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType || "default"}
          secureTextEntry={secureTextEntry}
          autoCapitalize="none"
        />
        {rightElement}
      </View>
    </View>
  );

  const SectionHeader = ({ icon, title }) => (
    <View style={styles.sectionHeader}>
      <Ionicons name={icon} size={16} color="#3b82f6" />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#1e3a5f", "#1e40af", "#2563eb"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.headerTitle}>Add Teacher</Text>
        <Text style={styles.headerSubtitle}>Register a new teacher account</Text>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Basic Info */}
        <View style={styles.card}>
          <SectionHeader icon="person-outline" title="Basic Information" />

          <InputField
            label="Full Name *"
            icon="person-outline"
            placeholder="e.g. John Doe"
            value={name}
            onChangeText={setName}
            keyboardType="default"
          />

          <InputField
            label="Email Address *"
            icon="mail-outline"
            placeholder="e.g. john@school.edu"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>Password *</Text>
            <View style={styles.inputWrapper}>
              <View style={styles.inputIcon}>
                <Ionicons name="lock-closed-outline" size={16} color="#64748b" />
              </View>
              <TextInput
                placeholder="Min 6 characters"
                placeholderTextColor="#94a3b8"
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={18}
                  color="#64748b"
                />
              </TouchableOpacity>
            </View>
          </View>

          <InputField
            label="Phone Number"
            icon="call-outline"
            placeholder="e.g. +91 9876543210"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <InputField
            label="Employee ID"
            icon="id-card-outline"
            placeholder="e.g. EMP-001"
            value={employeeId}
            onChangeText={setEmployeeId}
          />
        </View>

        {/* Professional Info */}
        <View style={styles.card}>
          <SectionHeader icon="briefcase-outline" title="Professional Details" />

          <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>Gender</Text>
            <View style={styles.pickerWrapper}>
              <View style={styles.inputIcon}>
                <Ionicons name="male-female-outline" size={16} color="#64748b" />
              </View>
              <Picker
                selectedValue={gender}
                onValueChange={setGender}
                style={styles.picker}
              >
                <Picker.Item label="Male" value="MALE" />
                <Picker.Item label="Female" value="FEMALE" />
                <Picker.Item label="Other" value="OTHER" />
              </Picker>
            </View>
          </View>

          <InputField
            label="Subject"
            icon="book-outline"
            placeholder="e.g. Mathematics"
            value={subject}
            onChangeText={setSubject}
          />

          <InputField
            label="Department"
            icon="grid-outline"
            placeholder="e.g. Science & Technology"
            value={department}
            onChangeText={setDepartment}
          />

          <InputField
            label="Qualification"
            icon="school-outline"
            placeholder="e.g. B.Ed, M.Sc"
            value={qualification}
            onChangeText={setQualification}
          />

          <InputField
            label="Experience (Years)"
            icon="time-outline"
            placeholder="e.g. 5"
            value={experienceYears}
            onChangeText={setExperienceYears}
            keyboardType="numeric"
          />

          <InputField
            label="Joining Date (YYYY-MM-DD)"
            icon="calendar-outline"
            placeholder="e.g. 2020-08-01"
            value={joiningDate}
            onChangeText={setJoiningDate}
          />
        </View>

        {/* School Assignment */}
        <View style={styles.card}>
          <SectionHeader icon="business-outline" title="School Assignment" />

          <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>Assign to School *</Text>
            {schools.length === 0 ? (
              <View style={styles.noSchoolBox}>
                <Ionicons name="alert-circle-outline" size={18} color="#f59e0b" />
                <Text style={styles.noSchoolText}>
                  No schools found. Please create a school first.
                </Text>
              </View>
            ) : (
              <View style={styles.pickerWrapper}>
                <View style={styles.inputIcon}>
                  <Ionicons name="business-outline" size={16} color="#64748b" />
                </View>
                <Picker
                  selectedValue={selectedSchool}
                  onValueChange={setSelectedSchool}
                  style={styles.picker}
                >
                  {schools.map((school) => (
                    <Picker.Item
                      key={school.id}
                      label={school.name}
                      value={school.id}
                    />
                  ))}
                </Picker>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity
          onPress={addTeacher}
          disabled={loading || schools.length === 0}
          activeOpacity={0.85}
          style={styles.buttonWrapper}
        >
          <LinearGradient
            colors={
              loading || schools.length === 0
                ? ["#94a3b8", "#94a3b8"]
                : ["#3b82f6", "#2563eb"]
            }
            style={styles.button}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="person-add-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.buttonText}>Create Teacher Account</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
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
    color: "#bfdbfe",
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
    gap: 16,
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
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: -0.2,
  },
  fieldWrapper: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 7,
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
    padding: 12,
    backgroundColor: "#f1f5f9",
    borderRightWidth: 1,
    borderRightColor: "#e2e8f0",
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: "#0f172a",
    fontWeight: "500",
  },
  eyeBtn: {
    padding: 12,
  },
  pickerWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    overflow: "hidden",
  },
  picker: {
    flex: 1,
    color: "#0f172a",
  },
  noSchoolBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fffbeb",
    padding: 14,
    borderRadius: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: "#fde68a",
  },
  noSchoolText: {
    flex: 1,
    fontSize: 13,
    color: "#92400e",
    fontWeight: "500",
  },
  buttonWrapper: {
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
    marginTop: 4,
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