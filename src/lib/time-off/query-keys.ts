export const hcmKeys = {
  batch: (employeeId: string) => ["hcm", "batch", employeeId] as const,
  cell: (employeeId: string, locationId: string) =>
    ["hcm", "cell", employeeId, locationId] as const,
  pending: () => ["hcm", "pending"] as const,
};
