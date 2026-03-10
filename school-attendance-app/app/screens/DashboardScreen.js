import React, { useContext, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { AuthContext } from "../context/AuthContext";
import axios from "../api/axios";

const { width } = Dimensions.get("window");

/* ─── helper: get initials ─── */
const getInitials = (name) => {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  return parts.length >= 2
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : parts[0][0].toUpperCase();
};

/* ─── helper: last 7 calendar days ─── */
const getLast7Days = () => {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      label: d.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 1),
      date: d.toISOString().split("T")[0],
      isToday: i === 0,
    });
  }
  return days;
};

/* ─── Circular progress ring (pure View arcs via borderRadius trick) ─── */
function RingProgress({ percent, size = 130, stroke = 10, color = "#3b82f6" }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  // We fake the ring with two semicircle clipping divs — but in RN we use a
  // simpler SVG-free trick: two rotated half-circles.
  const clampedPct = Math.min(100, Math.max(0, percent));
  const rotation = (clampedPct / 100) * 360;

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      {/* Background track */}
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: "rgba(255,255,255,0.15)",
        }}
      />
      {/* Filled arc — left half */}
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: "transparent",
          borderTopColor: clampedPct >= 25 ? color : "transparent",
          borderRightColor: clampedPct >= 75 ? color : "transparent",
          transform: [{ rotate: "-45deg" }],
        }}
      />
      {/* Extra fill for > 50% */}
      {clampedPct > 50 && (
        <View
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: stroke,
            borderColor: "transparent",
            borderTopColor: color,
            borderRightColor: clampedPct >= 50 ? color : "transparent",
            transform: [{ rotate: `${(clampedPct - 50) * 3.6 - 45}deg` }],
          }}
        />
      )}
      {/* Center text */}
      <Text style={{ fontSize: 28, fontWeight: "800", color: "#fff" }}>
        {clampedPct}%
      </Text>
      <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", fontWeight: "600" }}>
        Rate
      </Text>
    </View>
  );
}

export default function DashboardScreen({ navigation }) {
  const { user, role } = useContext(AuthContext);
  const isAdmin = role === "ADMIN";

  const [loadingStats, setLoadingStats] = useState(true);
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0, rate: 0 });
  const [weekMap, setWeekMap] = useState({}); // date → "PRESENT" | "ABSENT" | null
  const [todayMarked, setTodayMarked] = useState(false);
  const [adminStats, setAdminStats] = useState({ totalTeachers: 0, todayPresent: 0 });

  const last7Days = getLast7Days();
  const today = new Date().toISOString().split("T")[0];

  useFocusEffect(
    useCallback(() => {
      isAdmin ? fetchAdminStats() : fetchTeacherStats();
    }, [isAdmin])
  );

  /* ─── Teacher stats ─── */
  const fetchTeacherStats = async () => {
    try {
      const res = await axios.get("/teacher/history");
      const mine = res.data;

      const present = mine.filter((r) => r.status?.toUpperCase() === "PRESENT").length;
      const absent = mine.filter((r) => r.status?.toUpperCase() === "ABSENT").length;
      const total = mine.length;
      const rate = total > 0 ? Math.round((present / total) * 100) : 0;

      // build week map
      const map = {};
      mine.forEach((r) => { map[r.date] = r.status?.toUpperCase(); });
      setWeekMap(map);

      const todayRecord = mine.find((r) => r.date === today);
      setTodayMarked(!!todayRecord);
      setStats({ total, present, absent, rate });
    } catch (e) {
      console.log("Teacher stats error:", e.message);
    } finally {
      setLoadingStats(false);
    }
  };

  /* ─── Admin stats ─── */
  const fetchAdminStats = async () => {
    try {
      const res = await axios.get("/admin/report");
      const all = res.data;
      const total = all.length;
      const present = all.filter((r) => r.status?.toUpperCase() === "PRESENT").length;
      const rate = total > 0 ? Math.round((present / total) * 100) : 0;

      // unique teachers
      const teacherIds = [...new Set(all.map((r) => r.TeacherId))];
      const todayPresent = all.filter(
        (r) => r.date === today && r.status?.toUpperCase() === "PRESENT"
      ).length;

      setStats({ total, present, absent: total - present, rate });
      setAdminStats({ totalTeachers: teacherIds.length, todayPresent });
    } catch (e) {
      console.log("Admin stats error:", e.message);
    } finally {
      setLoadingStats(false);
    }
  };

  /* ─── greeting ─── */
  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "short", day: "numeric",
  });

  /* ─── RENDER ─── */
  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* ══════════════ HERO HEADER ══════════════ */}
        <LinearGradient
          colors={isAdmin ? ["#064e3b", "#065f46", "#047857"] : ["#0c1445", "#1e2d6b", "#1e40af"]}
          style={styles.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* top row */}
          <View style={styles.heroTop}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
            </View>
            <View style={styles.heroTopRight}>
              <Text style={styles.greeting}>{getGreeting()} 👋</Text>
              <Text style={styles.heroName}>{user?.name || "User"}</Text>
              <Text style={styles.heroDate}>{todayLabel}</Text>
            </View>
            <View style={styles.rolePill}>
              <Ionicons
                name={isAdmin ? "shield-checkmark" : "person"}
                size={12}
                color="#fff"
              />
              <Text style={styles.rolePillText}>{role}</Text>
            </View>
          </View>

          {/* ── Teacher: Ring + week strip ── */}
          {!isAdmin && (
            <>
              {loadingStats ? (
                <ActivityIndicator color="#fff" style={{ marginVertical: 30 }} />
              ) : (
                <View style={styles.heroCenter}>
                  <RingProgress percent={stats.rate} color="#60a5fa" />
                  <View style={styles.heroRightStats}>
                    <View style={styles.miniStat}>
                      <Text style={styles.miniStatNum}>{stats.present}</Text>
                      <Text style={styles.miniStatLabel}>Present</Text>
                    </View>
                    <View style={styles.miniStatDivider} />
                    <View style={styles.miniStat}>
                      <Text style={styles.miniStatNum}>{stats.absent}</Text>
                      <Text style={styles.miniStatLabel}>Absent</Text>
                    </View>
                    <View style={styles.miniStatDivider} />
                    <View style={styles.miniStat}>
                      <Text style={styles.miniStatNum}>{stats.total}</Text>
                      <Text style={styles.miniStatLabel}>Total</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Week strip */}
              <View style={styles.weekStrip}>
                {last7Days.map((d) => {
                  const status = weekMap[d.date];
                  const isPresent = status === "PRESENT";
                  const isAbsent = status === "ABSENT";
                  return (
                    <View key={d.date} style={styles.dayCol}>
                      <Text style={styles.dayLabel}>{d.label}</Text>
                      <View
                        style={[
                          styles.dayDot,
                          isPresent && styles.dayDotPresent,
                          isAbsent && styles.dayDotAbsent,
                          d.isToday && !status && styles.dayDotToday,
                        ]}
                      >
                        {isPresent && (
                          <Ionicons name="checkmark" size={10} color="#fff" />
                        )}
                        {isAbsent && (
                          <Ionicons name="close" size={10} color="#fff" />
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            </>
          )}

          {/* ── Admin: big KPI row ── */}
          {isAdmin && !loadingStats && (
            <View style={styles.adminKpiRow}>
              <View style={styles.adminKpi}>
                <Text style={styles.adminKpiNum}>{adminStats.totalTeachers}</Text>
                <Text style={styles.adminKpiLabel}>Teachers</Text>
              </View>
              <View style={styles.adminKpiDivider} />
              <View style={styles.adminKpi}>
                <Text style={styles.adminKpiNum}>{adminStats.todayPresent}</Text>
                <Text style={styles.adminKpiLabel}>Present Today</Text>
              </View>
              <View style={styles.adminKpiDivider} />
              <View style={styles.adminKpi}>
                <Text style={styles.adminKpiNum}>{stats.rate}%</Text>
                <Text style={styles.adminKpiLabel}>Overall Rate</Text>
              </View>
            </View>
          )}
          {isAdmin && loadingStats && (
            <ActivityIndicator color="#fff" style={{ marginVertical: 24 }} />
          )}
        </LinearGradient>

        {/* ══════════════ TODAY'S STATUS BANNER (Teacher) ══════════════ */}
        {!isAdmin && !loadingStats && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => !todayMarked && navigation.navigate("Attendance")}
            style={[
              styles.todayBanner,
              todayMarked ? styles.todayBannerPresent : styles.todayBannerPending,
            ]}
          >
            <View style={[styles.todayBannerIcon, { backgroundColor: todayMarked ? "#dcfce7" : "#fef3c7" }]}>
              <Ionicons
                name={todayMarked ? "checkmark-circle" : "alert-circle"}
                size={26}
                color={todayMarked ? "#16a34a" : "#d97706"}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.todayBannerTitle}>Today's Status</Text>
              <Text
                style={[
                  styles.todayBannerValue,
                  { color: todayMarked ? "#16a34a" : "#d97706" },
                ]}
              >
                {todayMarked ? "Attendance Marked ✅" : "Not Marked Yet — Tap to Mark"}
              </Text>
            </View>
            {!todayMarked && (
              <Ionicons name="chevron-forward" size={20} color="#d97706" />
            )}
          </TouchableOpacity>
        )}

        {/* ══════════════ STATS ROW (Admin only, visible outside hero) ══════════════ */}
        {isAdmin && !loadingStats && (
          <View style={styles.statsRow}>
            {[
              { label: "Present", value: stats.present, color: "#16a34a", bg: "#dcfce7", icon: "checkmark-circle" },
              { label: "Absent", value: stats.absent, color: "#ef4444", bg: "#fee2e2", icon: "close-circle" },
              { label: "Records", value: stats.total, color: "#3b82f6", bg: "#dbeafe", icon: "list" },
            ].map((s) => (
              <View key={s.label} style={styles.statBox}>
                <View style={[styles.statBoxIcon, { backgroundColor: s.bg }]}>
                  <Ionicons name={s.icon} size={20} color={s.color} />
                </View>
                <Text style={[styles.statBoxNum, { color: s.color }]}>{s.value}</Text>
                <Text style={styles.statBoxLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ══════════════ QUICK ACTIONS ══════════════ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          {!isAdmin ? (
            <View style={styles.actionsGrid}>
              <ActionCard
                icon="location"
                label="Mark Attendance"
                sub="GPS check-in"
                color="#3b82f6"
                bg="#eff6ff"
                onPress={() => navigation.navigate("Attendance")}
              />
              <ActionCard
                icon="time"
                label="History"
                sub="Past records"
                color="#f59e0b"
                bg="#fffbeb"
                onPress={() => navigation.navigate("History")}
              />
              <ActionCard
                icon="bar-chart"
                label="My Stats"
                sub={`${stats.rate}% rate`}
                color="#8b5cf6"
                bg="#f5f3ff"
                onPress={() => navigation.navigate("History")}
              />
              <ActionCard
                icon="person"
                label="Profile"
                sub="Settings"
                color="#0ea5e9"
                bg="#e0f2fe"
                onPress={() => navigation.navigate("Profile")}
              />
            </View>
          ) : (
            <View style={styles.actionsGrid}>
              <ActionCard
                icon="business"
                label="Create School"
                sub="Add location"
                color="#16a34a"
                bg="#dcfce7"
                onPress={() => navigation.navigate("Create School")}
              />
              <ActionCard
                icon="person-add"
                label="Add Teacher"
                sub="New account"
                color="#3b82f6"
                bg="#dbeafe"
                onPress={() => navigation.navigate("Add Teacher")}
              />
              <ActionCard
                icon="stats-chart"
                label="Reports"
                sub="All records"
                color="#f59e0b"
                bg="#fef3c7"
                onPress={() => navigation.navigate("Reports")}
              />
              <ActionCard
                icon="person"
                label="Profile"
                sub="Settings"
                color="#0ea5e9"
                bg="#e0f2fe"
                onPress={() => navigation.navigate("Profile")}
              />
            </View>
          )}
        </View>

        {/* ══════════════ DETAILED ACTION LIST ══════════════ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {isAdmin ? "Manage" : "My Activity"}
          </Text>

          {!isAdmin ? (
            <>
              <ListActionCard
                icon="location-outline"
                iconColor="#3b82f6"
                iconBg="#eff6ff"
                title="Mark Today's Attendance"
                sub={todayMarked ? "Already marked for today" : "Tap to check in via GPS"}
                badge={todayMarked ? { label: "Done", color: "#16a34a", bg: "#dcfce7" } : { label: "Pending", color: "#d97706", bg: "#fef3c7" }}
                onPress={() => navigation.navigate("Attendance")}
              />
              <ListActionCard
                icon="calendar-outline"
                iconColor="#8b5cf6"
                iconBg="#f5f3ff"
                title="Attendance History"
                sub={`${stats.present} days present out of ${stats.total}`}
                onPress={() => navigation.navigate("History")}
              />
              <ListActionCard
                icon="person-circle-outline"
                iconColor="#0ea5e9"
                iconBg="#e0f2fe"
                title="My Profile"
                sub={user?.email || "View account details"}
                onPress={() => navigation.navigate("Profile")}
              />
            </>
          ) : (
            <>
              <ListActionCard
                icon="business-outline"
                iconColor="#16a34a"
                iconBg="#dcfce7"
                title="Create New School"
                sub="Register with GPS coordinates & radius"
                onPress={() => navigation.navigate("Create School")}
              />
              <ListActionCard
                icon="person-add-outline"
                iconColor="#3b82f6"
                iconBg="#dbeafe"
                title="Add New Teacher"
                sub="Fill all professional details"
                onPress={() => navigation.navigate("Add Teacher")}
              />
              <ListActionCard
                icon="stats-chart-outline"
                iconColor="#f59e0b"
                iconBg="#fef3c7"
                title="View All Reports"
                sub={`${stats.total} total records · ${stats.rate}% present rate`}
                onPress={() => navigation.navigate("Reports")}
              />
              <ListActionCard
                icon="person-circle-outline"
                iconColor="#0ea5e9"
                iconBg="#e0f2fe"
                title="Admin Profile"
                sub={user?.email || "View account details"}
                onPress={() => navigation.navigate("Profile")}
              />
            </>
          )}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

/* ─── Grid action card ─── */
function ActionCard({ icon, label, sub, color, bg, onPress }) {
  return (
    <TouchableOpacity style={styles.gridCard} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.gridCardIcon, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={26} color={color} />
      </View>
      <Text style={styles.gridCardLabel}>{label}</Text>
      <Text style={styles.gridCardSub}>{sub}</Text>
    </TouchableOpacity>
  );
}

/* ─── List action card ─── */
function ListActionCard({ icon, iconColor, iconBg, title, sub, badge, onPress }) {
  return (
    <TouchableOpacity style={styles.listCard} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.listCardIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={22} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.listCardTitle}>{title}</Text>
        <Text style={styles.listCardSub} numberOfLines={1}>{sub}</Text>
      </View>
      {badge ? (
        <View style={[styles.badge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.badgeText, { color: badge.color }]}>{badge.label}</Text>
        </View>
      ) : (
        <Ionicons name="chevron-forward" size={18} color="#cbd5e1" />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f1f5f9" },
  scroll: { paddingBottom: 24 },

  /* ── Hero ── */
  hero: {
    paddingTop: Platform.OS === "ios" ? 56 : 36,
    paddingBottom: 28,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 22,
    gap: 12,
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.4)",
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#fff",
  },
  heroTopRight: { flex: 1 },
  greeting: { fontSize: 12, color: "rgba(255,255,255,0.65)", fontWeight: "500" },
  heroName: { fontSize: 20, fontWeight: "800", color: "#fff", letterSpacing: -0.3 },
  heroDate: { fontSize: 12, color: "rgba(255,255,255,0.55)", marginTop: 1 },
  rolePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  rolePillText: { color: "#fff", fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },

  heroCenter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  heroRightStats: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 0,
  },
  miniStat: { alignItems: "center", paddingHorizontal: 12 },
  miniStatNum: { fontSize: 22, fontWeight: "800", color: "#fff" },
  miniStatLabel: { fontSize: 11, color: "rgba(255,255,255,0.65)", fontWeight: "600", marginTop: 2 },
  miniStatDivider: { width: 1, height: 36, backgroundColor: "rgba(255,255,255,0.2)" },

  /* ── Week strip ── */
  weekStrip: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  dayCol: { alignItems: "center", gap: 6 },
  dayLabel: { fontSize: 11, color: "rgba(255,255,255,0.6)", fontWeight: "700" },
  dayDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  dayDotPresent: { backgroundColor: "#22c55e", borderColor: "#16a34a" },
  dayDotAbsent: { backgroundColor: "#ef4444", borderColor: "#dc2626" },
  dayDotToday: { borderColor: "#fff", borderWidth: 2 },

  /* ── Admin KPI row inside hero ── */
  adminKpiRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 12,
    marginTop: 8,
  },
  adminKpi: { flex: 1, alignItems: "center" },
  adminKpiNum: { fontSize: 26, fontWeight: "800", color: "#fff" },
  adminKpiLabel: { fontSize: 11, color: "rgba(255,255,255,0.65)", fontWeight: "600", marginTop: 2, textAlign: "center" },
  adminKpiDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.2)", marginVertical: 4 },

  /* ── Today banner ── */
  todayBanner: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 18,
    padding: 16,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 4,
  },
  todayBannerPresent: { backgroundColor: "#f0fdf4", borderWidth: 1, borderColor: "#bbf7d0" },
  todayBannerPending: { backgroundColor: "#fffbeb", borderWidth: 1, borderColor: "#fde68a" },
  todayBannerIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  todayBannerTitle: { fontSize: 12, color: "#64748b", fontWeight: "600" },
  todayBannerValue: { fontSize: 15, fontWeight: "700", marginTop: 2 },

  /* ── Admin Stats row ── */
  statsRow: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginTop: 16,
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statBoxIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  statBoxNum: { fontSize: 22, fontWeight: "800" },
  statBoxLabel: { fontSize: 11, color: "#94a3b8", fontWeight: "600" },

  /* ── Section ── */
  section: { marginHorizontal: 20, marginTop: 24 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 14,
    letterSpacing: -0.3,
  },

  /* ── Grid cards ── */
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  gridCard: {
    width: (width - 40 - 12) / 2,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  gridCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  gridCardLabel: { fontSize: 14, fontWeight: "700", color: "#1e293b", marginBottom: 3 },
  gridCardSub: { fontSize: 12, color: "#94a3b8", fontWeight: "500" },

  /* ── List cards ── */
  listCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 10,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  listCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  listCardTitle: { fontSize: 15, fontWeight: "700", color: "#1e293b", marginBottom: 3 },
  listCardSub: { fontSize: 12, color: "#94a3b8", fontWeight: "500" },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  badgeText: { fontSize: 12, fontWeight: "700" },
});