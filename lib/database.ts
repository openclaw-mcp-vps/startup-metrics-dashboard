import { promises as fs } from "node:fs";
import path from "node:path";

export interface PurchaseRecord {
  email: string;
  provider: "stripe" | "lemonsqueezy";
  sourceId: string;
  purchasedAt: string;
}

interface AccessStore {
  purchases: PurchaseRecord[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const ACCESS_FILE = path.join(DATA_DIR, "access-store.json");

async function ensureStoreFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  try {
    await fs.access(ACCESS_FILE);
  } catch {
    const initial: AccessStore = { purchases: [] };
    await fs.writeFile(ACCESS_FILE, JSON.stringify(initial, null, 2), "utf8");
  }
}

async function readStore(): Promise<AccessStore> {
  await ensureStoreFile();

  const raw = await fs.readFile(ACCESS_FILE, "utf8");

  try {
    const parsed = JSON.parse(raw) as AccessStore;

    if (!Array.isArray(parsed.purchases)) {
      return { purchases: [] };
    }

    return parsed;
  } catch {
    return { purchases: [] };
  }
}

async function writeStore(store: AccessStore) {
  await ensureStoreFile();
  const tmp = `${ACCESS_FILE}.tmp`;

  await fs.writeFile(tmp, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(tmp, ACCESS_FILE);
}

export async function savePurchaseRecord(record: PurchaseRecord) {
  const normalizedEmail = record.email.trim().toLowerCase();
  const store = await readStore();

  const existing = store.purchases.find(
    (item) =>
      item.provider === record.provider &&
      item.sourceId === record.sourceId &&
      item.email === normalizedEmail,
  );

  if (existing) {
    return existing;
  }

  const normalized: PurchaseRecord = {
    ...record,
    email: normalizedEmail,
  };

  store.purchases.push(normalized);
  await writeStore(store);

  return normalized;
}

export async function hasPurchaseForEmail(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const store = await readStore();

  return store.purchases.some((record) => record.email === normalizedEmail);
}

export async function listRecentPurchases(limit = 20) {
  const store = await readStore();
  return [...store.purchases]
    .sort((a, b) => (a.purchasedAt < b.purchasedAt ? 1 : -1))
    .slice(0, limit);
}
