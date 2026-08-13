import { StyleSheet, View } from "react-native";
import { lineColor } from "@/theme";

export function LineMarkers({ lines }: { lines: string[] }) {
  return (
    <View
      accessibilityLabel={`Linhas ${lines.join(", ")}`}
      style={styles.container}
    >
      {lines.map((line) => (
        <View
          key={line}
          style={[styles.marker, { backgroundColor: lineColor(line) }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  marker: {
    width: 34,
    height: 7,
    borderColor: "rgba(23, 33, 38, 0.12)",
    borderWidth: 1,
  },
});
