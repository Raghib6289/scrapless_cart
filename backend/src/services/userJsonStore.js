import bcrypt from "bcryptjs";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const USERS_JSON_PATH = path.resolve(__dirname, "../../../users.json");

function normalizeUserRecord(user, existing = null) {
  const email = String(user.email || existing?.email || "").trim().toLowerCase();
  const id = String(user._id || user.id || existing?.id || `usr_${Date.now()}`);
  const nowIso = new Date().toISOString();

  return {
    id,
    name: String(user.name || existing?.name || "").trim(),
    email,
    passwordHash: user.passwordHash || existing?.passwordHash || "",
    role: user.role || existing?.role || "customer",
    preferredCategories: Array.isArray(user.preferredCategories)
      ? user.preferredCategories
      : existing?.preferredCategories || [],
    createdAt: user.createdAt
      ? new Date(user.createdAt).toISOString()
      : existing?.createdAt || nowIso,
    updatedAt: nowIso,
  };
}

export async function readUsersJson() {
  try {
    const raw = await fs.readFile(USERS_JSON_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === "ENOENT") {
      return [];
    }
    console.warn("Unable to parse users.json:", err.message);
    return [];
  }
}

export async function writeUsersJson(users) {
  try {
    await fs.mkdir(path.dirname(USERS_JSON_PATH), { recursive: true });
    await fs.writeFile(USERS_JSON_PATH, `${JSON.stringify(users, null, 2)}\n`, "utf8");
  } catch (err) {
    console.warn("Unable to write users.json:", err.message);
  }
}

/**
 * Migrate any legacy plaintext `password` entries in users.json to bcrypt `passwordHash`.
 */
export async function ensureHashedUsersJson() {
  const users = await readUsersJson();
  let changed = false;

  const normalized = await Promise.all(
    users.map(async (entry) => {
      if (!entry || !entry.email) return null;
      if (entry.password && !entry.passwordHash) {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(String(entry.password), salt);
        changed = true;
        const { password: _ignored, ...rest } = entry;
        return normalizeUserRecord({ ...rest, passwordHash });
      }
      if (entry.password) {
        changed = true;
        const { password: _ignored, ...rest } = entry;
        return normalizeUserRecord(rest);
      }
      return normalizeUserRecord(entry, entry);
    })
  );

  const cleaned = normalized.filter(Boolean);
  if (changed) {
    await writeUsersJson(cleaned);
  }
  return cleaned;
}

export async function findUserInJsonByEmail(email) {
  const target = String(email || "").trim().toLowerCase();
  if (!target) return null;
  const users = await ensureHashedUsersJson();
  return users.find((u) => String(u.email).toLowerCase() === target) || null;
}

export async function upsertUserInJson(userLike) {
  const users = await ensureHashedUsersJson();
  const targetEmail = String(userLike.email || "").trim().toLowerCase();
  if (!targetEmail) return null;

  const index = users.findIndex((u) => String(u.email).toLowerCase() === targetEmail);
  const record = normalizeUserRecord(userLike, index >= 0 ? users[index] : null);

  if (index >= 0) {
    users[index] = record;
  } else {
    users.push(record);
  }

  await writeUsersJson(users);
  return record;
}

export async function syncUsersToJson(userDocs = []) {
  for (const doc of userDocs) {
    await upsertUserInJson(doc);
  }
}

export { USERS_JSON_PATH };
