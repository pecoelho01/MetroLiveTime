// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getNetworkById } from "@/app/lib/metro/config";
import { useFavoriteGroups } from "@/app/(metro)/[network]/home/hooks/useFavoriteGroups";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("useFavoriteGroups", () => {
  it("remove uma associação sem remover outra e depois remove globalmente", async () => {
    const network = getNetworkById("lisbon");
    const station = network.stations[0];
    const storage = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });
    const { result } = renderHook(() => useFavoriteGroups(network));

    await waitFor(() => expect(result.current.groups).toHaveLength(1));

    let groupId: string | null = null;
    act(() => {
      groupId = result.current.addGroupAndSave("Casa", station, "Amarela toward-start");
    });
    act(() => {
      result.current.saveStation(station, "my-favorites", "Amarela toward-end");
    });

    expect(groupId).not.toBeNull();
    expect(result.current.groups.flatMap((group) => group.stationCodes)).toEqual([station.code, station.code]);
    expect(JSON.parse(localStorage.getItem("metro-favorite-groups-lisbon") || "null").groups).toEqual([
      {
        id: "my-favorites",
        name: "Os meus favoritos",
        stationCodes: [station.code],
        stationDirections: { [station.code]: "Amarela toward-end" },
      },
      {
        id: groupId,
        name: "Casa",
        stationCodes: [station.code],
        stationDirections: { [station.code]: "Amarela toward-start" },
      },
    ]);

    act(() => {
      result.current.toggleStation(groupId as string, station);
    });

    expect(result.current.groups.find((group) => group.id === "my-favorites")?.stationCodes).toEqual([station.code]);
    expect(result.current.groups.find((group) => group.id === groupId)?.stationCodes).toEqual([]);
    expect(JSON.parse(localStorage.getItem("metro-favorite-groups-lisbon") || "null").groups).toEqual(result.current.groups);

    act(() => {
      result.current.toggleFavorite(station);
    });

    expect(result.current.favoriteCodes).toEqual([]);
    expect(result.current.groups.every((group) => !group.stationCodes.includes(station.code))).toBe(true);
    const storedGroups = JSON.parse(localStorage.getItem("metro-favorite-groups-lisbon") || "null").groups;
    expect(storedGroups).toEqual(result.current.groups);
    expect(storedGroups.every((group: { stationCodes: string[] }) => !group.stationCodes.includes(station.code))).toBe(true);
  });
});
