import fs from "fs";
import path from "path";
import { getAgentStats } from "@/lib/referral-store";

export type WalletApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface AgentWithdrawalRequest {
  id: string;
  reference: string;
  agentId: string;
  agentName: string;
  amount: number;
  channel: "MoMo" | "Bank";
  network?: string;
  accountNumber: string;
  accountName: string;
  notes?: string;
  status: WalletApprovalStatus;
  reviewedById?: string;
  reviewedByName?: string;
  reviewedByRole?: string;
  reviewNote?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface AgentWalletTransaction {
  id: string;
  reference: string;
  agentId: string;
  type: "WITHDRAWAL" | "CUSTOMER_PAYMENT";
  amount: number; // negative for debit
  description: string;
  customerId?: string;
  customerName?: string;
  orderId?: string;
  orderNumber?: string;
  status: WalletApprovalStatus | "COMPLETED";
  createdAt: string;
}

export interface DriverCashRemittance {
  id: string;
  reference: string;
  driverId: string;
  driverName: string;
  amount: number;
  method: "Cash at Depot" | "MoMo" | "Bank";
  notes?: string;
  status: WalletApprovalStatus;
  approvedById?: string;
  approvedByName?: string;
  approvedByRole?: string;
  reviewNote?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface DriverWalletTransaction {
  id: string;
  reference: string;
  driverId: string;
  type: "COD_COLLECTION" | "CASH_REMITTANCE";
  amount: number; // positive for COD collection, negative for remittance
  description: string;
  orderId?: string;
  orderNumber?: string;
  customerName?: string;
  status: WalletApprovalStatus | "COMPLETED";
  approvedByName?: string;
  approvedByRole?: string;
  createdAt: string;
}

export interface AdminWalletLedgerEntry {
  id: string;
  reference: string;
  type: "DRIVER_REMITTANCE_RECEIVED" | "AGENT_WITHDRAWAL_PAID";
  amount: number; // positive for driver cash in, negative for agent payout out
  counterpartyId: string;
  counterpartyName: string;
  approvedById: string;
  approvedByName: string;
  approvedByRole: string;
  description: string;
  createdAt: string;
}

interface PersistedWalletState {
  agentWithdrawals: AgentWithdrawalRequest[];
  agentTransactions: AgentWalletTransaction[];
  driverRemittances: DriverCashRemittance[];
  driverTransactions: DriverWalletTransaction[];
  adminLedger: AdminWalletLedgerEntry[];
}

const DATA_DIR = path.join(process.cwd(), ".fnet-data");
const WALLET_FILE = path.join(DATA_DIR, "wallets.json");

const DEFAULT_STATE: PersistedWalletState = {
  agentWithdrawals: [],
  agentTransactions: [],
  driverRemittances: [],
  driverTransactions: [],
  adminLedger: [],
};

const globalForWallets = globalThis as unknown as {
  walletState?: PersistedWalletState;
};

function loadState(): PersistedWalletState {
  try {
    if (fs.existsSync(WALLET_FILE)) {
      const raw = fs.readFileSync(WALLET_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return {
          agentWithdrawals: Array.isArray(parsed.agentWithdrawals) ? parsed.agentWithdrawals : [],
          agentTransactions: Array.isArray(parsed.agentTransactions) ? parsed.agentTransactions : [],
          driverRemittances: Array.isArray(parsed.driverRemittances) ? parsed.driverRemittances : [],
          driverTransactions: Array.isArray(parsed.driverTransactions) ? parsed.driverTransactions : [],
          adminLedger: Array.isArray(parsed.adminLedger) ? parsed.adminLedger : [],
        };
      }
    }
  } catch {
    // fallback
  }
  return {
    agentWithdrawals: [],
    agentTransactions: [],
    driverRemittances: [],
    driverTransactions: [],
    adminLedger: [],
  };
}

function getState(): PersistedWalletState {
  if (!globalForWallets.walletState) {
    globalForWallets.walletState = loadState();
  }
  return globalForWallets.walletState;
}

function saveState(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(WALLET_FILE, JSON.stringify(getState(), null, 2), "utf-8");
  } catch {
    // non-fatal
  }
}

// ── Agent Wallet ──────────────────────────────────────────────────────────────

export async function getAgentWalletSummary(agentId: string) {
  const state = getState();
  const stats = await getAgentStats(agentId);
  const grossEarnedGHS = Number(stats.totalCommissionGHS || 0);

  const withdrawals = state.agentWithdrawals
    .filter((w) => w.agentId === agentId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const transactions = state.agentTransactions
    .filter((t) => t.agentId === agentId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const withdrawnGHS = withdrawals
    .filter((w) => w.status === "APPROVED")
    .reduce((sum, w) => sum + w.amount, 0);

  const pendingWithdrawalsGHS = withdrawals
    .filter((w) => w.status === "PENDING")
    .reduce((sum, w) => sum + w.amount, 0);

  const spentOnCustomersGHS = transactions
    .filter((t) => t.type === "CUSTOMER_PAYMENT" && t.status === "COMPLETED")
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const availableBalanceGHS = Math.max(
    0,
    Number((grossEarnedGHS - withdrawnGHS - spentOnCustomersGHS).toFixed(2))
  );
  const withdrawableBalanceGHS = Math.max(
    0,
    Number((availableBalanceGHS - pendingWithdrawalsGHS).toFixed(2))
  );

  return {
    agentId,
    agentCode: stats.agentCode,
    grossEarnedGHS,
    withdrawnGHS,
    pendingWithdrawalsGHS,
    spentOnCustomersGHS,
    availableBalanceGHS,
    withdrawableBalanceGHS,
    withdrawals,
    transactions,
  };
}

export async function requestAgentWithdrawal(
  agentId: string,
  agentName: string,
  input: {
    amount: number;
    channel: "MoMo" | "Bank";
    network?: string;
    accountNumber: string;
    accountName: string;
    notes?: string;
  }
): Promise<{ success: boolean; withdrawal?: AgentWithdrawalRequest; error?: string }> {
  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { success: false, error: "Withdrawal amount must be greater than zero." };
  }
  if (!input.accountNumber?.trim() || !input.accountName?.trim()) {
    return { success: false, error: "Account number and account name are required." };
  }

  const summary = await getAgentWalletSummary(agentId);
  if (amount > summary.withdrawableBalanceGHS) {
    return {
      success: false,
      error: `Insufficient withdrawable balance. Available: GH₵ ${summary.withdrawableBalanceGHS.toFixed(2)}.`,
    };
  }

  const now = new Date().toISOString();
  const id = `awdr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const reference = `WDR-${Date.now().toString().slice(-6)}`;

  const withdrawal: AgentWithdrawalRequest = {
    id,
    reference,
    agentId,
    agentName,
    amount,
    channel: input.channel,
    network: input.network?.trim() || undefined,
    accountNumber: input.accountNumber.trim(),
    accountName: input.accountName.trim(),
    notes: input.notes?.trim() || undefined,
    status: "PENDING",
    createdAt: now,
  };

  const tx: AgentWalletTransaction = {
    id: `atx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    reference,
    agentId,
    type: "WITHDRAWAL",
    amount: -amount,
    description: `Withdrawal (${input.channel}${input.network ? ` - ${input.network}` : ""}) to ${input.accountNumber}`,
    status: "PENDING",
    createdAt: now,
  };

  const state = getState();
  state.agentWithdrawals.unshift(withdrawal);
  state.agentTransactions.unshift(tx);
  saveState();

  return { success: true, withdrawal };
}

export async function payCustomerOrderFromAgentWallet(
  agentId: string,
  input: {
    customerId: string;
    customerName: string;
    orderId: string;
    orderNumber: string;
    amount: number;
  }
): Promise<{ success: boolean; transaction?: AgentWalletTransaction; error?: string }> {
  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { success: false, error: "Order payment amount must be greater than zero." };
  }

  const summary = await getAgentWalletSummary(agentId);
  if (amount > summary.withdrawableBalanceGHS) {
    return {
      success: false,
      error: `Insufficient agent wallet balance (Available: GH₵ ${summary.withdrawableBalanceGHS.toFixed(2)}, Required: GH₵ ${amount.toFixed(2)}).`,
    };
  }

  const tx: AgentWalletTransaction = {
    id: `atx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    reference: `AWP-${Date.now().toString().slice(-6)}`,
    agentId,
    type: "CUSTOMER_PAYMENT",
    amount: -amount,
    description: `Paid order ${input.orderNumber} for ${input.customerName}`,
    customerId: input.customerId,
    customerName: input.customerName,
    orderId: input.orderId,
    orderNumber: input.orderNumber,
    status: "COMPLETED",
    createdAt: new Date().toISOString(),
  };

  const state = getState();
  state.agentTransactions.unshift(tx);
  saveState();

  return { success: true, transaction: tx };
}

export async function reviewAgentWithdrawal(
  requestId: string,
  input: {
    action: "APPROVE" | "REJECT";
    reviewerId: string;
    reviewerName: string;
    reviewerRole: string;
    note?: string;
  }
): Promise<{ success: boolean; withdrawal?: AgentWithdrawalRequest; error?: string }> {
  const state = getState();
  const withdrawal = state.agentWithdrawals.find((w) => w.id === requestId);
  if (!withdrawal) {
    return { success: false, error: "Withdrawal request not found." };
  }
  if (withdrawal.status !== "PENDING") {
    return { success: false, error: `Withdrawal request is already ${withdrawal.status}.` };
  }

  const nextStatus: WalletApprovalStatus =
    input.action === "APPROVE" ? "APPROVED" : "REJECTED";
  const now = new Date().toISOString();

  withdrawal.status = nextStatus;
  withdrawal.reviewedById = input.reviewerId;
  withdrawal.reviewedByName = input.reviewerName;
  withdrawal.reviewedByRole = input.reviewerRole;
  withdrawal.reviewNote = input.note?.trim() || undefined;
  withdrawal.reviewedAt = now;

  const matchingTx = state.agentTransactions.find(
    (t) => t.reference === withdrawal.reference && t.type === "WITHDRAWAL"
  );
  if (matchingTx) {
    matchingTx.status = nextStatus;
  }

  if (nextStatus === "APPROVED") {
    state.adminLedger.unshift({
      id: `al_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      reference: withdrawal.reference,
      type: "AGENT_WITHDRAWAL_PAID",
      amount: -withdrawal.amount,
      counterpartyId: withdrawal.agentId,
      counterpartyName: withdrawal.agentName,
      approvedById: input.reviewerId,
      approvedByName: input.reviewerName,
      approvedByRole: input.reviewerRole,
      description: `Agent commission payout to ${withdrawal.agentName} (${withdrawal.channel} ${withdrawal.accountNumber})`,
      createdAt: now,
    });
  }

  saveState();
  return { success: true, withdrawal };
}

// ── Driver Cash Wallet & Remittances ──────────────────────────────────────────

export function recordDriverCodCollection(input: {
  driverId: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  amount: number;
}): void {
  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) return;

  const state = getState();
  const exists = state.driverTransactions.some(
    (t) => t.type === "COD_COLLECTION" && t.orderId === input.orderId
  );
  if (exists) return;

  state.driverTransactions.unshift({
    id: `dtx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    reference: input.orderNumber || `COD-${input.orderId.slice(-6)}`,
    driverId: input.driverId,
    type: "COD_COLLECTION",
    amount,
    description: `COD collected from ${input.customerName} (${input.orderNumber})`,
    orderId: input.orderId,
    orderNumber: input.orderNumber,
    customerName: input.customerName,
    status: "COMPLETED",
    createdAt: new Date().toISOString(),
  });
  saveState();
}

export async function getDriverWalletSummary(driverId: string) {
  const state = getState();

  const transactions = state.driverTransactions
    .filter((t) => t.driverId === driverId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const remittances = state.driverRemittances
    .filter((r) => r.driverId === driverId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalCodCollectedGHS = transactions
    .filter((t) => t.type === "COD_COLLECTION")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalRemittedGHS = remittances
    .filter((r) => r.status === "APPROVED")
    .reduce((sum, r) => sum + r.amount, 0);

  const pendingRemittanceGHS = remittances
    .filter((r) => r.status === "PENDING")
    .reduce((sum, r) => sum + r.amount, 0);

  const cashInHandGHS = Math.max(
    0,
    Number((totalCodCollectedGHS - totalRemittedGHS).toFixed(2))
  );
  const remittableCashGHS = Math.max(
    0,
    Number((cashInHandGHS - pendingRemittanceGHS).toFixed(2))
  );

  return {
    driverId,
    cashInHandGHS,
    remittableCashGHS,
    totalCodCollectedGHS,
    totalRemittedGHS,
    pendingRemittanceGHS,
    remittances,
    transactions,
  };
}

export async function submitDriverRemittance(
  driverId: string,
  driverName: string,
  input: {
    amount: number;
    method: "Cash at Depot" | "MoMo" | "Bank";
    reference?: string;
    notes?: string;
  }
): Promise<{ success: boolean; remittance?: DriverCashRemittance; error?: string }> {
  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { success: false, error: "Handover amount must be greater than zero." };
  }

  const summary = await getDriverWalletSummary(driverId);
  if (amount > summary.remittableCashGHS) {
    return {
      success: false,
      error: `Amount exceeds remittable cash in hand (Available: GH₵ ${summary.remittableCashGHS.toFixed(2)}).`,
    };
  }

  const now = new Date().toISOString();
  const id = `drem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const reference = input.reference?.trim() || `REM-${Date.now().toString().slice(-6)}`;

  const remittance: DriverCashRemittance = {
    id,
    reference,
    driverId,
    driverName,
    amount,
    method: input.method,
    notes: input.notes?.trim() || undefined,
    status: "PENDING",
    createdAt: now,
  };

  const tx: DriverWalletTransaction = {
    id: `dtx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    reference,
    driverId,
    type: "CASH_REMITTANCE",
    amount: -amount,
    description: `Cash handover to Admin/Manager (${input.method})`,
    status: "PENDING",
    createdAt: now,
  };

  const state = getState();
  state.driverRemittances.unshift(remittance);
  state.driverTransactions.unshift(tx);
  saveState();

  return { success: true, remittance };
}

export async function reviewDriverRemittance(
  remittanceId: string,
  input: {
    action: "APPROVE" | "REJECT";
    reviewerId: string;
    reviewerName: string;
    reviewerRole: string;
    note?: string;
  }
): Promise<{ success: boolean; remittance?: DriverCashRemittance; error?: string }> {
  const state = getState();
  const remittance = state.driverRemittances.find((r) => r.id === remittanceId);
  if (!remittance) {
    return { success: false, error: "Cash remittance record not found." };
  }
  if (remittance.status !== "PENDING") {
    return { success: false, error: `Remittance is already ${remittance.status}.` };
  }

  const nextStatus: WalletApprovalStatus =
    input.action === "APPROVE" ? "APPROVED" : "REJECTED";
  const now = new Date().toISOString();

  remittance.status = nextStatus;
  remittance.approvedById = input.reviewerId;
  remittance.approvedByName = input.reviewerName;
  remittance.approvedByRole = input.reviewerRole;
  remittance.reviewNote = input.note?.trim() || undefined;
  remittance.approvedAt = now;

  const matchingTx = state.driverTransactions.find(
    (t) => t.reference === remittance.reference && t.type === "CASH_REMITTANCE"
  );
  if (matchingTx) {
    matchingTx.status = nextStatus;
    matchingTx.approvedByName = input.reviewerName;
    matchingTx.approvedByRole = input.reviewerRole;
  }

  if (nextStatus === "APPROVED") {
    state.adminLedger.unshift({
      id: `al_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      reference: remittance.reference,
      type: "DRIVER_REMITTANCE_RECEIVED",
      amount: remittance.amount,
      counterpartyId: remittance.driverId,
      counterpartyName: remittance.driverName,
      approvedById: input.reviewerId,
      approvedByName: input.reviewerName,
      approvedByRole: input.reviewerRole,
      description: `COD cash received from ${remittance.driverName} (${remittance.method}) — Approved by ${input.reviewerName} (${input.reviewerRole})`,
      createdAt: now,
    });
  }

  saveState();
  return { success: true, remittance };
}

// ── Admin & Manager Wallet Overview & Approvals ───────────────────────────────

export async function getAdminWalletAndApprovals() {
  const state = getState();

  const totalReceivedFromDriversGHS = state.adminLedger
    .filter((e) => e.type === "DRIVER_REMITTANCE_RECEIVED")
    .reduce((sum, e) => sum + e.amount, 0);

  const totalAgentWithdrawalsPaidGHS = state.adminLedger
    .filter((e) => e.type === "AGENT_WITHDRAWAL_PAID")
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);

  const adminWalletBalanceGHS = Number(
    (totalReceivedFromDriversGHS - totalAgentWithdrawalsPaidGHS).toFixed(2)
  );

  const driverRemittances = [...state.driverRemittances].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const agentWithdrawals = [...state.agentWithdrawals].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return {
    adminWalletBalanceGHS,
    totalReceivedFromDriversGHS,
    totalAgentWithdrawalsPaidGHS,
    pendingDriverRemittances: driverRemittances.filter((r) => r.status === "PENDING"),
    allDriverRemittances: driverRemittances,
    pendingAgentWithdrawals: agentWithdrawals.filter((w) => w.status === "PENDING"),
    allAgentWithdrawals: agentWithdrawals,
    adminLedger: [...state.adminLedger].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  };
}
