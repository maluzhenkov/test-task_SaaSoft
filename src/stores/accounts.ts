import { defineStore } from "pinia";
import type { Account, AccountType } from "../types/accounts";
import { ref, watch } from "vue";

export const ACCOUNTS_STORAGE_KEY = "accounts";

function loadInitialAccounts(): Account[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map(normalizeAccount)
      .filter((item): item is Account => item !== null);
  } catch {
    return [];
  }
}

function normalizeAccount(value: unknown): Account | null {
  if (typeof value !== "object" || value === null) return null;

  const obj = value as Record<string, unknown>;

  return {
    id: typeof obj.id === "string" ? obj.id : crypto.randomUUID?.() ?? String(Date.now()),
    type: (obj.type === "LDAP" || obj.type === "LOCAL" ? obj.type : "LOCAL") as AccountType,
    login: typeof obj.login === "string" ? obj.login : "",
    password: normalizePassword(obj.type, obj.password),
    labels: normalizeLabels(obj.labels),
  };
}

function normalizePassword(type: unknown, password: unknown): string | null {
  if (type === "LDAP") return null;
  return typeof password === "string" ? password : "";
}

function normalizeLabels(labels: unknown): Array<{ text: string }> {
  if (!Array.isArray(labels)) return [];

  return labels
    .map((item) => {
      if (typeof item === "string") return { text: item };
      if (typeof item === "object" && item !== null && "text" in item) {
        const text = (item as any).text;
        return typeof text === "string" ? { text } : null;
      }
      return null;
    })
    .filter((l): l is { text: string } => l !== null);
}

export const useAccountsStore = defineStore("accounts", () => {
  const accounts = ref(loadInitialAccounts());

  watch(
    accounts,
    (newAccounts) => {
      window?.localStorage.setItem(
        ACCOUNTS_STORAGE_KEY,
        JSON.stringify(newAccounts),
      );
    },
    { deep: true },
  );

  function addEmptyAccount() {
    const id =
      crypto.randomUUID?.() ??
      `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    const newAccount: Account = {
      id,
      type: "LOCAL",
      login: "",
      password: "",
      labels: [],
    };

    accounts.value.push(newAccount);
  }
  function updateAccount(updated: Account) {
    const index = accounts.value.findIndex((item) => item.id === updated.id);
    if (index === -1) {
      accounts.value.push(updated);
    } else {
      accounts.value.splice(index, 1, updated);
    }
  }
  function removeAccount(id: string) {
    accounts.value = accounts.value.filter((item) => item.id !== id);
  }
  function setAccounts(newAccounts: Account[]) {
    accounts.value = newAccounts;
  }

  return {
    accounts,
    addEmptyAccount,
    updateAccount,
    removeAccount,
    setAccounts,
  };
});
