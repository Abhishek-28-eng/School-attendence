import React, { useState, useContext, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  ScrollView,
  Animated,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";

const { width, height } = Dimensions.get("window");

/* ─── Animated Input Field ─── */
function InputField({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  secureTextEntry,
  error,
  rightElement,
  autoCapitalize = "none",
}) {
  const [focused, setFocused] = useState(false);
  const borderAnim = useRef(new Animated.Value(0)).current;

  const onFocus = () => {
    setFocused(true);
    Animated.timing(borderAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const onBlur = () => {
    setFocused(false);
    Animated.timing(borderAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [error ? "#ef4444" : "#2a3a5c", "#3b82f6"],
  });

  return (
    <View style={styles.fieldWrapper}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Animated.View style={[styles.inputBox, { borderColor }]}>
        <View style={styles.inputIconWrapper}>
          <Ionicons
            name={icon}
            size={18}
            color={focused ? "#3b82f6" : "#4a5568"}
          />
        </View>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#3d5070"
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType || "default"}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
          onFocus={onFocus}
          onBlur={onBlur}
          selectionColor="#3b82f6"
        />
        {rightElement}
      </Animated.View>
      {!!error && (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle-outline" size={13} color="#ef4444" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
}

/* ─── Main Screen ─── */
export default function LoginScreen() {
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailErr, setEmailErr] = useState("");
  const [passErr, setPassErr] = useState("");
  const [globalErr, setGlobalErr] = useState("");

  /* ─── Validation ─── */
  const validate = () => {
    let valid = true;
    setEmailErr("");
    setPassErr("");
    setGlobalErr("");

    if (!email.trim()) {
      setEmailErr("Email is required");
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailErr("Enter a valid email address");
      valid = false;
    }

    if (!password.trim()) {
      setPassErr("Password is required");
      valid = false;
    } else if (password.trim().length < 6) {
      setPassErr("Password must be at least 6 characters");
      valid = false;
    }

    return valid;
  };

  /* ─── Submit ─── */
  const handleLogin = async () => {
    if (!validate()) return;

    try {
      setLoading(true);
      await login(email.trim(), password.trim());
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        "Invalid email or password. Please try again.";
      setGlobalErr(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Full-screen dark gradient background */}
      <LinearGradient
        colors={["#060d1f", "#0c1445", "#0f1d5e"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.6, y: 1 }}
      />

      {/* Decorative circles */}
      <View style={[styles.orb, styles.orbTR]} />
      <View style={[styles.orb, styles.orbBL]} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Logo / Branding ── */}
        <View style={styles.brandSection}>
          <LinearGradient
            colors={["rgba(59,130,246,0.25)", "rgba(37,99,235,0.1)"]}
            style={styles.logoRing}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Image
              source={require("../../assets/icon.png")}
              style={{ width: 50, height: 50, borderRadius: 12 }}
            />
          </LinearGradient>

          <Text style={styles.appName}>Attendance System</Text>
          <Text style={styles.appTagline}>School · Secure · Smart</Text>
        </View>

        {/* ── Card ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome Back</Text>
          <Text style={styles.cardSubtitle}>
            Sign in to your account to continue
          </Text>

          {/* Global error */}
          {!!globalErr && (
            <View style={styles.globalErrBox}>
              <Ionicons name="warning-outline" size={16} color="#f87171" />
              <Text style={styles.globalErrText}>{globalErr}</Text>
            </View>
          )}

          {/* Email */}
          <InputField
            label="Email Address"
            icon="mail-outline"
            placeholder="e.g. john@school.edu"
            value={email}
            onChangeText={(v) => { setEmail(v); setEmailErr(""); setGlobalErr(""); }}
            keyboardType="email-address"
            error={emailErr}
          />

          {/* Password */}
          <InputField
            label="Password"
            icon="lock-closed-outline"
            placeholder="••••••••"
            value={password}
            onChangeText={(v) => { setPassword(v); setPassErr(""); setGlobalErr(""); }}
            secureTextEntry={!showPass}
            error={passErr}
            rightElement={
              <TouchableOpacity
                onPress={() => setShowPass((p) => !p)}
                style={styles.eyeBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons
                  name={showPass ? "eye-off-outline" : "eye-outline"}
                  size={18}
                  color="#4a5568"
                />
              </TouchableOpacity>
            }
          />

          {/* Sign In Button */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
            style={styles.btnWrapper}
          >
            <LinearGradient
              colors={loading ? ["#334155", "#334155"] : ["#3b82f6", "#1d4ed8"]}
              style={styles.btn}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Ionicons
                    name="log-in-outline"
                    size={20}
                    color="#fff"
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.btnText}>Sign In</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>secured access</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Info chips */}
          <View style={styles.chipsRow}>
            <View style={styles.chip}>
              <Ionicons name="shield-checkmark-outline" size={14} color="#60a5fa" />
              <Text style={styles.chipText}>Role-based</Text>
            </View>
            <View style={styles.chip}>
              <Ionicons name="location-outline" size={14} color="#34d399" />
              <Text style={styles.chipText}>GPS verified</Text>
            </View>
            <View style={styles.chip}>
              <Ionicons name="lock-closed-outline" size={14} color="#c084fc" />
              <Text style={styles.chipText}>JWT secure</Text>
            </View>
          </View>
        </View>

        {/* Bottom label */}
        <Text style={styles.bottomNote}>
          Contact your admin if you don't have an account.
        </Text>

        <View style={{ height: 32 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  /* ── Decorative orbs ── */
  orb: {
    position: "absolute",
    borderRadius: 999,
    opacity: 0.12,
  },
  orbTR: {
    width: 260,
    height: 260,
    backgroundColor: "#3b82f6",
    top: -80,
    right: -80,
  },
  orbBL: {
    width: 200,
    height: 200,
    backgroundColor: "#6366f1",
    bottom: 80,
    left: -60,
  },

  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
  },

  /* ── Branding ── */
  brandSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  logoRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: "rgba(59,130,246,0.3)",
  },
  logoEmoji: { fontSize: 44 },
  appName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  appTagline: {
    fontSize: 13,
    color: "rgba(255,255,255,0.4)",
    fontWeight: "500",
    letterSpacing: 2,
    textTransform: "uppercase",
  },

  /* ── Card ── */
  card: {
    backgroundColor: "rgba(15, 25, 60, 0.85)",
    borderRadius: 28,
    padding: 28,
    borderWidth: 1,
    borderColor: "rgba(59,130,246,0.18)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
  },
  cardTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#f1f5f9",
    marginBottom: 6,
    letterSpacing: -0.4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 24,
    fontWeight: "500",
  },

  /* ── Global error ── */
  globalErrBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(239,68,68,0.12)",
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.3)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
  },
  globalErrText: {
    flex: 1,
    fontSize: 13,
    color: "#f87171",
    fontWeight: "500",
  },

  /* ── Input ── */
  fieldWrapper: { marginBottom: 20 },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#94a3b8",
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 16,
    borderWidth: 1.5,
    overflow: "hidden",
  },
  inputIconWrapper: {
    paddingHorizontal: 14,
    paddingVertical: 15,
    borderRightWidth: 1,
    borderRightColor: "rgba(255,255,255,0.06)",
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: "#f1f5f9",
    fontWeight: "500",
  },
  eyeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 15,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
    marginLeft: 4,
  },
  errorText: {
    fontSize: 12,
    color: "#ef4444",
    fontWeight: "500",
  },

  /* ── Sign In Button ── */
  btnWrapper: {
    marginTop: 8,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  btn: {
    paddingVertical: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  btnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.4,
  },

  /* ── Divider ── */
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  dividerText: {
    fontSize: 11,
    color: "#334155",
    fontWeight: "600",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },

  /* ── Info chips ── */
  chipsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    fontWeight: "600",
  },

  /* ── Bottom note ── */
  bottomNote: {
    textAlign: "center",
    fontSize: 13,
    color: "rgba(255,255,255,0.25)",
    marginTop: 24,
    fontWeight: "500",
    lineHeight: 20,
  },
});