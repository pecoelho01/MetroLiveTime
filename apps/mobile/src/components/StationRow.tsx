import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Station } from "@/api/contracts";
import { LineMarkers } from "@/components/LineMarkers";
import { colors } from "@/theme";

export function StationRow({
  station,
  favorite,
  onOpen,
  onToggleFavorite,
}: {
  station: Station;
  favorite: boolean;
  onOpen: () => void;
  onToggleFavorite: () => void;
}) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Abrir estação ${station.name}`}
        onPress={onOpen}
        style={({ pressed }) => [styles.stationButton, pressed && styles.pressed]}
      >
        <Text style={styles.stationName}>{station.name}</Text>
        <View style={styles.stationMeta}>
          <LineMarkers lines={station.lines} />
          <Text style={styles.stationCode}>{station.code}</Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={favorite
          ? `Remover ${station.name} dos favoritos`
          : `Adicionar ${station.name} aos favoritos`}
        accessibilityState={{ selected: favorite }}
        hitSlop={8}
        onPress={onToggleFavorite}
        style={({ pressed }) => [styles.favoriteButton, pressed && styles.pressed]}
      >
        <Text style={[styles.favoriteIcon, favorite && styles.favoriteActive]}>
          {favorite ? "★" : "☆"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 82,
    flexDirection: "row",
    alignItems: "stretch",
    backgroundColor: colors.surface,
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  stationButton: {
    flex: 1,
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  stationName: {
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 16,
    fontWeight: "800",
  },
  stationMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stationCode: {
    color: colors.textMuted,
    fontFamily: "monospace",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  favoriteButton: {
    width: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  favoriteIcon: {
    color: colors.textMuted,
    fontSize: 27,
  },
  favoriteActive: {
    color: "#D39200",
  },
  pressed: {
    opacity: 0.55,
  },
});
