<script setup lang="ts">
import { ElButton, ElEmpty } from "element-plus";
import { computed } from "vue";
import { useAccountsStore } from "../stores/accounts";
import AccountItem from "./AccountItem.vue";

const accountsStore = useAccountsStore();

const accounts = computed(() => accountsStore.accounts);

const handleAddAccount = () => {
  accountsStore.addEmptyAccount();
};

const handleRemoveAccount = (id: string) => {
  accountsStore.removeAccount(id);
};
</script>

<template>
  <div class="accounts-root">
    <header class="accounts-header">
      <div>
        <h1 class="title">Учетные записи</h1>
        <p class="subtitle">
          Управляйте учетными записями, указывая метки, тип, логин и пароль.
        </p>
      </div>
      <ElButton type="primary" @click="handleAddAccount">
        + Добавить учетную запись
      </ElButton>
    </header>

    <section class="label-hint">
      <h2 class="hint-title">Метка</h2>
      <p class="hint-text">
        Необязательное поле. Введите текстовые метки через символ
        <code>;</code>. Максимум 50 символов на одну метку.
      </p>
      <p class="hint-example">Пример: <code>admin; разработка; тест</code></p>
    </section>

    <section v-if="accounts.length > 0" class="accounts-list">
      <AccountItem
        v-for="account in accounts"
        :key="account.id"
        :account="account"
        @remove="handleRemoveAccount"
      />
    </section>
    <section v-else class="accounts-empty">
      <ElEmpty description="Еще нет ни одной учетной записи">
        <template #extra>
          <ElButton type="primary" @click="handleAddAccount">
            Добавить первую запись
          </ElButton>
        </template>
      </ElEmpty>
    </section>
    <div class="label-hint">
      <pre class="hint-example">
        {{ accounts }}
      </pre>
    </div>
  </div>
</template>

<style scoped>
.accounts-root {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.accounts-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.subtitle {
  margin: 4px 0 0;
  color: #606266;
  font-size: 14px;
}

.label-hint {
  padding: 16px 20px;
  border-radius: 8px;
  background-color: #f9fafc;
  border: 1px solid #e4e7ed;
}

.hint-title {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
}

.hint-text {
  margin: 0 0 4px;
  font-size: 13px;
  color: #606266;
}

.hint-example {
  margin: 0;
  font-size: 13px;
  color: #909399;
}

.accounts-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.accounts-empty {
  margin-top: 8px;
}
</style>
