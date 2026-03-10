import React, { useContext } from "react";
import { View, ActivityIndicator, Text, Image } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";

import WelcomeScreenOne from "../screens/WelcomeScreenOne";
import WelcomeScreenTwo from "../screens/WelcomeScreenTwo";
import LoginScreen from "../screens/LoginScreen";
import DashboardScreen from "../screens/DashboardScreen";
import AttendanceScreen from "../screens/AttendanceScreen";
import HistoryScreen from "../screens/HistoryScreen";
import ProfileScreen from "../screens/ProfileScreen";

import CreateSchoolScreen from "../screens/admin/CreateSchoolScreen";
import AddTeacherScreen from "../screens/admin/AddTeacherScreen";
import ReportsScreen from "../screens/admin/ReportsScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/* ═══════════════ HEADER TITLE ═══════════════ */

const HeaderTitle = () => (
  <View style={{ flexDirection: "row", alignItems: "center" }}>
    <Image
      source={require("../../assets/icon.png")}
      style={{ width: 24, height: 24, borderRadius: 6, marginRight: 8 }}
    />
    <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 18, letterSpacing: 0.5 }}>
      Attendance System
    </Text>
  </View>
);

/* ═══════════════ TEACHER TABS ═══════════════ */

function TeacherTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: "#1e293b", elevation: 0 },
        headerShadowVisible: false,
        headerTitleAlign: "center",
        headerTintColor: "#fff",
        headerTitle: () => <HeaderTitle />,
        tabBarActiveTintColor: "#3b82f6",
        tabBarInactiveTintColor: "#94a3b8",
        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 5,
          backgroundColor: "#ffffff",
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 10,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
        tabBarIcon: ({ color, focused }) => {
          const icons = {
            Dashboard: focused ? "home" : "home-outline",
            Attendance: focused ? "location" : "location-outline",
            History: focused ? "time" : "time-outline",
            Profile: focused ? "person" : "person-outline",
          };
          return <Ionicons name={icons[route.name]} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: "Home" }} />
      <Tab.Screen name="Attendance" component={AttendanceScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

/* ═══════════════ ADMIN TABS ═══════════════ */

function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: "#14532d", elevation: 0 },
        headerShadowVisible: false,
        headerTitleAlign: "center",
        headerTintColor: "#fff",
        headerTitle: () => <HeaderTitle />,
        tabBarActiveTintColor: "#16a34a",
        tabBarInactiveTintColor: "#94a3b8",
        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 5,
          backgroundColor: "#ffffff",
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 10,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarIcon: ({ color, focused }) => {
          const icons = {
            Dashboard: focused ? "home" : "home-outline",
            "Create School": focused ? "business" : "business-outline",
            "Add Teacher": focused ? "person-add" : "person-add-outline",
            Reports: focused ? "stats-chart" : "stats-chart-outline",
            Profile: focused ? "person" : "person-outline",
          };
          return <Ionicons name={icons[route.name]} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: "Home" }} />
      <Tab.Screen name="Create School" component={CreateSchoolScreen} />
      <Tab.Screen name="Add Teacher" component={AddTeacherScreen} />
      <Tab.Screen name="Reports" component={ReportsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

/* ═══════════════ SPLASH / LOADING ═══════════════ */

function SplashScreen() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0c1445" }}>
      <Image
        source={require("../../assets/icon.png")}
        style={{ width: 90, height: 90, marginBottom: 24, borderRadius: 24 }}
      />
      <ActivityIndicator size="large" color="#3b82f6" />
      <Text style={{ color: "rgba(255,255,255,0.5)", marginTop: 16, fontSize: 14, fontWeight: "500" }}>
        Loading...
      </Text>
    </View>
  );
}

/* ═══════════════ ROOT NAVIGATOR ═══════════════ */

export default function AppNavigator() {
  const { role, loading } = useContext(AuthContext);

  /* Still reading AsyncStorage — show branded splash */
  if (loading) return <SplashScreen />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: "fade" }}>

        {/* ── Not logged in → always show Welcome first, then Login ── */}
        {!role ? (
          <>
            <Stack.Screen name="WelcomeOne" component={WelcomeScreenOne} />
            <Stack.Screen name="WelcomeTwo" component={WelcomeScreenTwo} />
            <Stack.Screen name="Login" component={LoginScreen} options={{ animation: "slide_from_right" }} />
          </>
        ) : role === "ADMIN" ? (
          /* ── Admin ── */
          <Stack.Screen name="Admin" component={AdminTabs} />
        ) : (
          /* ── Teacher ── */
          <Stack.Screen name="Teacher" component={TeacherTabs} />
        )}

      </Stack.Navigator>
    </NavigationContainer>
  );
}