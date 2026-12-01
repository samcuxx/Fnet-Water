import fs from "fs";
import path from "path";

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

const DATA_DIR = path.join(process.cwd(), ".fnet-data");
const SETTINGS_FILE = path.join(DATA_DIR, "system-settings.json");

function loadPersistedSettings(): SystemSettings {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const raw = fs.readFileSync(SETTINGS_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    }
  } catch {
    // fallback to defaults
  }
  return { ...DEFAULT_SETTINGS };
}

function savePersistedSettings(settings: SystemSettings): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), "utf-8");
  } catch {
    // non-fatal
  }
}

const globalForSettings = globalThis as unknown as {
  systemSettings?: SystemSettings;
};

export function getSystemSettings(): SystemSettings {
  if (!globalForSettings.systemSettings) {
    globalForSettings.systemSettings = loadPersistedSettings();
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
  savePersistedSettings(next);
  return next;
}
