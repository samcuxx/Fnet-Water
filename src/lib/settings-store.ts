export interface SystemSettings {
  referralsPerReward: number;
  freeBottlesPerReward: number;
  rewardProductLabel: string;
  agentCommissionPerRefillGHS: number;
  standardDeliveryFeeGHS: number;
  freeDeliveryMinBottles: number;
  lowStockAlertThreshold: number;
  updatedAt: string;
}

const DEFAULT_SETTINGS: SystemSettings = {
  referralsPerReward: 5,
  freeBottlesPerReward: 1,
  rewardProductLabel: "18.9L Refill Bottle",
  agentCommissionPerRefillGHS: 5.0,
  standardDeliveryFeeGHS: 10.0,
  freeDeliveryMinBottles: 5,
  lowStockAlertThreshold: 100,
  updatedAt: new Date().toISOString(),
};

const globalForSettings = globalThis as unknown as {
  systemSettings?: SystemSettings;
};

export function getSystemSettings(): SystemSettings {
  if (!globalForSettings.systemSettings) {
    globalForSettings.systemSettings = { ...DEFAULT_SETTINGS };
  }
  return globalForSettings.systemSettings;
}

export function updateSystemSettings(
  updates: Partial<Omit<SystemSettings, "updatedAt">>
): SystemSettings {
  const current = getSystemSettings();
  const next: SystemSettings = {
    referralsPerReward: Math.max(
      1,
      Math.floor(Number(updates.referralsPerReward ?? current.referralsPerReward))
    ),
    freeBottlesPerReward: Math.max(
      1,
      Math.floor(Number(updates.freeBottlesPerReward ?? current.freeBottlesPerReward))
    ),
    rewardProductLabel:
      updates.rewardProductLabel?.trim() || current.rewardProductLabel,
    agentCommissionPerRefillGHS: Math.max(
      0,
      Number(updates.agentCommissionPerRefillGHS ?? current.agentCommissionPerRefillGHS)
    ),
    standardDeliveryFeeGHS: Math.max(
      0,
      Number(updates.standardDeliveryFeeGHS ?? current.standardDeliveryFeeGHS)
    ),
    freeDeliveryMinBottles: Math.max(
      1,
      Math.floor(Number(updates.freeDeliveryMinBottles ?? current.freeDeliveryMinBottles))
    ),
    lowStockAlertThreshold: Math.max(
      1,
      Math.floor(Number(updates.lowStockAlertThreshold ?? current.lowStockAlertThreshold))
    ),
    updatedAt: new Date().toISOString(),
  };
  globalForSettings.systemSettings = next;
  return next;
}
