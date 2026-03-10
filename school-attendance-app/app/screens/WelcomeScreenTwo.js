// WelcomeScreenTwo is no longer used separately.
// All 3 onboarding slides are handled in WelcomeScreenOne.js
// This file is kept as a safe redirect in case it's ever referenced.
import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";

export default function WelcomeScreenTwo({ navigation }) {
  useEffect(() => {
    navigation.replace("WelcomeOne");
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0c1445" }}>
      <ActivityIndicator color="#3b82f6" size="large" />
    </View>
  );
}