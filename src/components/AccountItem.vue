<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import {
  ElCard,
  ElInput,
  ElSelect,
  ElOption,
  ElButton,
} from "element-plus";
import type {
  Account,
  AccountType,
  AccountValidationErrors,
} from "../types/accounts";
import { useAccountsStore } from "../stores/accounts";
import { Delete } from "@element-plus/icons-vue";

const props = defineProps<{
  account: Account;
}>();

const emit = defineEmits<{
  remove: [id: string];
}>();

const store = useAccountsStore();

const labelText = ref(props.account.labels.map((l) => l.text).join("; "));
const type = ref<AccountType>(props.account.type);
const login = ref<string>(props.account.login);
const password = ref<string>(props.account.password ?? "");

const errors = reactive<AccountValidationErrors>({});

const isLocalType = computed(() => type.value === "LOCAL");

const typeOptions: { label: string; value: AccountType }[] = [
  { label: "LDAP", value: "LDAP" },
  { label: "Локальная", value: "LOCAL" },
];

const buildLabelsFromString = (value: string) => {
  return value.split(";").reduce((acc, part) => {
    const trimmed = part.trim();
    if (trimmed) {
      acc.push({ text: trimmed.slice(0, 50) });
    }
    return acc;
  }, [] as Array<{ text: string }>);
};

const buildAccountPayload = (): Account => {
  return {
    id: props.account.id,
    type: type.value,
    login: login.value.trim(),
    password: isLocalType.value ? password.value : null,
    labels: buildLabelsFromString(labelText.value),
  };
};

const validateAccount = (candidate: Account): AccountValidationErrors => {
  const currentErrors: AccountValidationErrors = {};

  const trimmedLogin = candidate.login.trim();
  if (!trimmedLogin || trimmedLogin.length > 100) {
    currentErrors.login = true;
  }

  if (candidate.type === "LOCAL") {
    const pwd = (candidate.password ?? "").trim();
    if (!pwd || pwd.length > 100) {
      currentErrors.password = true;
    }
  }

  return currentErrors;
};

const applyErrors = (nextErrors: AccountValidationErrors) => {
  errors.labels = nextErrors.labels;
  errors.type = nextErrors.type;
  errors.login = nextErrors.login;
  errors.password = nextErrors.password;
};

const saveIfValid = () => {
  const candidate = buildAccountPayload();
  const validationErrors = validateAccount(candidate);
  applyErrors(validationErrors);

  const hasErrors = Object.values(validationErrors).some(Boolean);
  if (hasErrors) return;

  store.updateAccount(candidate);
};

const handleLabelsBlur = () => {
  saveIfValid();
};

const handleTypeChange = (value: AccountType) => {
  type.value = value;
  if (value === "LDAP") {
    password.value = "";
  }
  saveIfValid();
};

const handleLoginBlur = () => {
  saveIfValid();
};

const handlePasswordBlur = () => {
  if (!isLocalType.value) return;
  saveIfValid();
};

const handleRemoveClick = () => {
  emit("remove", props.account.id);
};
</script>

<template>
  <ElCard class="account-card" shadow="never">
    <div class="account-layout">
      <div class="field-group" :class="{ 'has-error': errors.labels }">
        <span class="field-label">Метка</span>
        <ElInput
          v-model="labelText"
          placeholder="admin; разработка; тест"
          @blur="handleLabelsBlur"
        />
      </div>

      <div class="field-group">
        <span class="field-label">Тип записи</span>
        <ElSelect
          v-model="type"
          placeholder="Выберите тип"
          @change="handleTypeChange"
        >
          <ElOption
            v-for="option in typeOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </ElSelect>
      </div>

      <div class="field-group" :class="{ 'grid-spanned': !isLocalType, 'has-error': errors.login }">
        <span class="field-label required">Логин</span>
        <ElInput
          v-model="login"
          placeholder="Введите логин"
          @blur="handleLoginBlur"
        />
      </div>

      <div
        v-if="isLocalType"
        class="field-group"
        :class="{ 'has-error': errors.password }"
      >
        <span class="field-label required">Пароль</span>
        <ElInput
          v-model="password"
          type="password"
          placeholder="Введите пароль"
          show-password
          @blur="handlePasswordBlur"
        />
      </div>

      <div class="field-actions">
        <ElButton type="danger" :icon="Delete" @click="handleRemoveClick" />
      </div>
    </div>
  </ElCard>
</template>

<style scoped>
.account-card {
  border-radius: 8px;
}

.account-layout {
  display: grid;
  grid-template-columns:
    minmax(140px, 1.1fr) minmax(140px, 0.9fr) minmax(160px, 1.1fr) minmax(
      160px,
      1.1fr
    )
    auto;
  gap: 12px 16px;
  align-items: flex-end;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.field-label {
  font-size: 13px;
  color: #606266;
}

.field-label.required::after {
  content: " *";
  color: #f56c6c;
}

.field-actions {
  display: flex;
  justify-content: flex-end;
  grid-column-end: -1;
}

.field-group.has-error :deep(.el-input__wrapper),
.field-group.has-error :deep(.el-select__wrapper) {
  box-shadow: 0 0 0 1px #f56c6c inset;
}

.grid-spanned {
  grid-column: span 2;
}

@media (max-width: 900px) {
  .account-layout {
    grid-template-columns: 1fr;
  }

  .field-actions {
    justify-content: flex-start;
  }
}
</style>
