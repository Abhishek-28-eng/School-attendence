import React, { useContext } from "react";
import { Text } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";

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

/* ================= HEADER TITLE COMPONENT ================= */

const HeaderTitle = ({ color }) => (
  <Text
    style={{
      color: "#fff",
      fontWeight: "bold",
      fontSize: 18,
      letterSpacing: 0.5,
    }}
  >
     Attendance System
  </Text>
);

/* ================= TEACHER TABS ================= */

function TeacherTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: "#2563eb",
          elevation: 0,
        },
        headerShadowVisible: false,
        headerTitleAlign: "center",
        headerTintColor: "#fff",
        headerTitle: () => <HeaderTitle />,
        tabBarActiveTintColor: "#2563eb",
        tabBarInactiveTintColor: "#888",
        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 5,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
        },
        tabBarIcon: ({ color }) => {
          const icons = {
            Dashboard: "home-outline",
            Attendance: "location-outline",
            History: "time-outline",
            Profile: "person-outline",
          };

          return (
            <Ionicons
              name={icons[route.name]}
              size={22}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: "Home" }}
      />
      <Tab.Screen name="Attendance" component={AttendanceScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

/* ================= ADMIN TABS ================= */

function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: "#16a34a",
          elevation: 0,
        },
        headerShadowVisible: false,
        headerTitleAlign: "center",
        headerTintColor: "#fff",
        headerTitle: () => <HeaderTitle />,
        tabBarActiveTintColor: "#16a34a",
        tabBarInactiveTintColor: "#888",
        tabBarStyle: {
          height: 70,
          paddingBottom: 8,
          paddingTop: 5,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
        },
        tabBarIcon: ({ color }) => {
          const icons = {
            Dashboard: "home-outline",
            "Create School": "business-outline",
            "Add Teacher": "person-add-outline",
            Reports: "stats-chart-outline",
            Profile: "person-outline",
          };

          return (
            <Ionicons
              name={icons[route.name]}
              size={22}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: "Home" }}
      />
      <Tab.Screen name="Create School" component={CreateSchoolScreen} />
      <Tab.Screen name="Add Teacher" component={AddTeacherScreen} />
      <Tab.Screen name="Reports" component={ReportsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

/* ================= MAIN NAVIGATION ================= */

export default function AppNavigator() {
  const { role } = useContext(AuthContext);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!role ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : role === "ADMIN" ? (
          <Stack.Screen name="Admin" component={AdminTabs} />
        ) : (
          <Stack.Screen name="Teacher" component={TeacherTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}