import { ref } from 'vue';
import { defineStore } from 'pinia';

export const useToastStore = defineStore('toast', () => {
  const messages = ref([]);
  let nextId = 0;

  const removeMessage = (id) => {
    messages.value = messages.value.filter((message) => message.id !== id);
  };

  // type 是 'success' 或 'danger'，對應 Bootstrap 的 bg-success、bg-danger；依 id 移除，5 秒後只會移除這一則
  const pushMessage = (type, text) => {
    const id = nextId;
    nextId += 1;
    messages.value.push({ id, type, title: type === 'success' ? '成功' : '失敗', text });
    setTimeout(() => removeMessage(id), 5000);
  };

  return { messages, pushMessage, removeMessage };
});
