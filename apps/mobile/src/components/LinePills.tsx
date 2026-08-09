import { StyleSheet, Text, View } from "react-native";
import { lineColor } from "@/theme";

export function LinePills({ lines }: { lines: string[] }) {
  return (
    <View style={styles.container} accessibilityLabel={`Linhas ${lines.join(", ")}`}>
      {lines.map((line) => (
        <View key={line} style={[styles.pill, { backgroundColor: lineColor(line) }]}>
          <Text style={styles.label}>{line}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  pill: {
    minWidth: 25,
    alignItems: "center",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  label: {
    color: "white",
    fontSize: 11,
    fontWeight: "800",
  },
});
