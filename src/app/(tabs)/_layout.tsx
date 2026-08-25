import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AdBanner from "../../components/AdBanner";

const COLORS = {
  background: "#070C18",
  surface: "#111827",
  border: "#243047",
  active: "#52D6FF",
  inactive: "#718096",
};

type IconName = React.ComponentProps<typeof Ionicons>["name"];

const icons: Record<string, { active: IconName; inactive: IconName }> = {
  index: { active: "home", inactive: "home-outline" },
  analytics: { active: "stats-chart", inactive: "stats-chart-outline" },
  history: { active: "time", inactive: "time-outline" },
  ride: { active: "navigate", inactive: "navigate-outline" },
};

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        sceneStyle: { backgroundColor: COLORS.background },
        tabBarActiveTintColor: COLORS.active,
        tabBarInactiveTintColor: COLORS.inactive,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          height: (route.name === "ride" ? 60 : 110) + insets.bottom,
          paddingTop: route.name === "ride" ? 7 : 57,
          paddingBottom: Math.max(insets.bottom, 8),
          backgroundColor: COLORS.surface,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          elevation: 0,
        },
        tabBarBackground: () =>
          route.name === "ride" ? null : (
            <View style={styles.adArea}>
              <AdBanner />
            </View>
          ),
        tabBarLabelStyle: { fontSize: 10, fontWeight: "700" },
        tabBarIcon: ({ focused, color, size }) => {
          const icon = icons[route.name] ?? icons.index;
          return (
            <Ionicons
              name={focused ? icon.active : icon.inactive}
              size={Math.min(size, 22)}
              color={color}
            />
          );
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="ride" options={{ title: "Ride" }} />
      <Tabs.Screen name="analytics" options={{ title: "Analytics" }} />
      <Tabs.Screen name="history" options={{ title: "History" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  adArea: {
    alignItems: "center",
    height: 50,
    backgroundColor: COLORS.background,
  },
});
