<script setup>
import { useToastStore } from '../stores/toast.js';

const toastStore = useToastStore();
</script>

<template>
  <!-- 只套用 Bootstrap Toast 的樣式（toast show），顯示與移除由 store 控制，不使用 Toast 的 JS -->
  <div class="toast-container position-fixed bottom-0 end-0 p-3">
    <div
      v-for="message in toastStore.messages"
      :key="message.id"
      class="toast show"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div class="toast-header text-white" :class="`bg-${message.type}`">
        <strong class="me-auto">{{ message.title }}</strong>
        <button
          type="button"
          class="btn-close"
          aria-label="Close"
          @click="toastStore.removeMessage(message.id)"
        ></button>
      </div>
      <div class="toast-body">{{ message.text }}</div>
    </div>
  </div>
</template>
