// Compare parsed snapshots by value, including dates, without relying on property order.
export function snapshotValue(data: unknown) {
  return JSON.stringify(data, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  );
}
