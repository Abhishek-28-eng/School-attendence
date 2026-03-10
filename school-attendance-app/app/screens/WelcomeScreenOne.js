import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
  Animated,
  Platform,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

/* ─── Slide Data ─── */
const SLIDES = [
  {
    id: "1",
    icon: "school",
    title: "School Attendance\nMade Smart",
    subtitle:
      "A modern, GPS-powered attendance system built for teachers and school administrators.",
    colors: ["#0c1445", "#1e2d6b", "#2563eb"],
    accentColor: "#60a5fa",
    features: [],
  },
  {
    id: "2",
    icon: "location-sharp",
    title: "Location-Based\nCheck-In",
    subtitle:
      "Teachers simply tap to check in. The system verifies they are within school premises automatically.",
    colors: ["#064e3b", "#065f46", "#059669"],
    accentColor: "#34d399",
    features: [
      { icon: "navigate-circle-outline", label: "GPS verified within school radius" },
      { icon: "lock-closed-outline", label: "Cannot fake location" },
      { icon: "time-outline", label: "Logs exact check-in time" },
    ],
  },
  {
    id: "3",
    icon: "stats-chart",
    title: "Real-Time\nReports & Insights",
    subtitle:
      "Admins get full reports. Teachers track their own attendance history. Everything in one place.",
    colors: ["#3b0764", "#6b21a8", "#7c3aed"],
    accentColor: "#c084fc",
    features: [
      { icon: "bar-chart-outline", label: "Monthly attendance reports" },
      { icon: "person-circle-outline", label: "Role-based secure access" },
      { icon: "cloud-download-outline", label: "Export CSV data anytime" },
    ],
  },
];

export default function WelcomeScreenOne({ navigation }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const goNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    } else {
      handleGetStarted();
    }
  };

  const handleGetStarted = () => {
    navigation.replace("Login");
  };

  const handleSkip = () => {
    navigation.replace("Login");
  };

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index ?? 0);
    }
  }).current;

  const renderSlide = ({ item, index }) => (
    <LinearGradient colors={item.colors} style={styles.slide} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }}>
      {/* Decorative blobs */}
      <View style={[styles.blob, styles.blobTop, { backgroundColor: item.accentColor }]} />
      <View style={[styles.blob, styles.blobBottom, { backgroundColor: item.accentColor }]} />

      {/* Icon */}
      <View style={[styles.iconRing, { borderColor: `${item.accentColor}55` }]}>
        <LinearGradient
          colors={["rgba(255,255,255,0.18)", "rgba(255,255,255,0.06)"]}
          style={styles.iconGradient}
        >
          {item.id === "1" ? (
            <Image
              source={require("../../assets/icon.png")}
              style={{ width: 66, height: 66, borderRadius: 18 }}
            />
          ) : (
            <Ionicons name={item.icon} size={66} color="#fff" />
          )}
        </LinearGradient>
      </View>

      {/* Text */}
      <Text style={styles.slideTitle}>{item.title}</Text>
      <Text style={styles.slideSubtitle}>{item.subtitle}</Text>

      {/* Feature pills */}
      {item.features.length > 0 && (
        <View style={styles.featureList}>
          {item.features.map((f, i) => (
            <View key={i} style={[styles.featurePill, { backgroundColor: `${item.accentColor}22`, borderColor: `${item.accentColor}44` }]}>
              <Ionicons name={f.icon} size={15} color={item.accentColor} />
              <Text style={[styles.featureText, { color: item.accentColor }]}>{f.label}</Text>
            </View>
          ))}
        </View>
      )}
    </LinearGradient>
  );

  const slide = SLIDES[currentIndex];

  return (
    <View style={styles.container}>
      {/* Slides */}
      <Animated.FlatList
        ref={flatRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={renderSlide}
        scrollEventThrottle={16}
      />

      {/* Bottom overlay */}
      <View style={styles.bottomOverlay}>
        {/* Dots */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [8, 28, 8],
              extrapolate: "clamp",
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.35, 1, 0.35],
              extrapolate: "clamp",
            });
            return (
              <Animated.View
                key={i}
                style={[styles.dot, { width: dotWidth, opacity }]}
              />
            );
          })}
        </View>

        {/* Buttons */}
        <View style={styles.btnRow}>
          {currentIndex < SLIDES.length - 1 ? (
            <>
              <TouchableOpacity onPress={handleSkip} style={styles.skipBtn} activeOpacity={0.7}>
                <Text style={styles.skipText}>Skip</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={goNext} activeOpacity={0.85} style={styles.nextBtnWrapper}>
                <LinearGradient
                  colors={SLIDES[currentIndex]?.colors?.slice(1).reverse() ?? ["#3b82f6", "#2563eb"]}
                  style={styles.nextBtn}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.nextBtnText}>Next</Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" />
                </LinearGradient>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity onPress={handleGetStarted} activeOpacity={0.85} style={styles.getStartedWrapper}>
              <LinearGradient
                colors={["#7c3aed", "#6d28d9"]}
                style={styles.getStartedBtn}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="rocket-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.getStartedText}>Get Started</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0c1445" },

  /* ── Slide ── */
  slide: {
    width,
    minHeight: height,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingTop: Platform.OS === "ios" ? 80 : 60,
    paddingBottom: 200,
  },
  blob: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    opacity: 0.08,
  },
  blobTop: { top: -80, right: -80 },
  blobBottom: { bottom: 100, left: -80 },

  iconRing: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40,
  },
  iconGradient: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  // Removed emoji style

  slideTitle: {
    fontSize: 34,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
    lineHeight: 42,
    letterSpacing: -0.8,
    marginBottom: 18,
  },
  slideSubtitle: {
    fontSize: 16,
    color: "rgba(255,255,255,0.65)",
    textAlign: "center",
    lineHeight: 24,
    fontWeight: "400",
    marginBottom: 32,
  },

  featureList: { gap: 10, width: "100%" },
  featurePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  featureText: { fontSize: 14, fontWeight: "600" },

  /* ── Bottom ── */
  bottomOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: Platform.OS === "ios" ? 44 : 28,
    paddingHorizontal: 28,
    paddingTop: 20,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginBottom: 24,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "#fff",
  },
  btnRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 14,
  },
  skipBtn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  skipText: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 16,
    fontWeight: "600",
  },
  nextBtnWrapper: {
    flex: 1,
    borderRadius: 18,
    overflow: "hidden",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  nextBtn: {
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 18,
  },
  nextBtnText: { color: "#fff", fontSize: 17, fontWeight: "700" },

  getStartedWrapper: {
    flex: 1,
    borderRadius: 18,
    overflow: "hidden",
    elevation: 6,
    shadowColor: "#7c3aed",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  getStartedBtn: {
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  getStartedText: { color: "#fff", fontSize: 18, fontWeight: "800", letterSpacing: 0.3 },
});