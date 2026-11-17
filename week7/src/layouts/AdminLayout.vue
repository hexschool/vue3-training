<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { API_BASE } from '../api.js';
import { useToastStore } from '../stores/toast.js';

const router = useRouter();
const toastStore = useToastStore();

const isLoggingOut = ref(false);

// 登出成功後清掉 cookie 與 axios headers，再回到登入頁
const logout = async () => {
  isLoggingOut.value = true;
  try {
    const response = await axios.post(`${API_BASE}/logout`);
    document.cookie = 'hexToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
    delete axios.defaults.headers.common.Authorization;
    toastStore.pushMessage('success', response.data.message);
    router.push('/login');
  } catch (error) {
    toastStore.pushMessage('danger', `登出失敗：${error.response?.data?.message}`);
  } finally {
    isLoggingOut.value = false;
  }
};
</script>

<template>
  <nav class="navbar navbar-expand bg-body-tertiary">
    <div class="container">
      <ul class="navbar-nav">
        <li class="nav-item">
          <RouterLink class="nav-link" exact-active-class="active" to="/admin/products">
            產品管理
          </RouterLink>
        </li>
        <li class="nav-item">
          <RouterLink class="nav-link" exact-active-class="active" to="/admin/coupons">
            優惠券管理
          </RouterLink>
        </li>
      </ul>
      <ul class="navbar-nav ms-auto">
        <li class="nav-item">
          <RouterLink class="nav-link" to="/">回前台</RouterLink>
        </li>
        <li class="nav-item">
          <button type="button" class="nav-link" :disabled="isLoggingOut" @click="logout">
            登出
          </button>
        </li>
      </ul>
    </div>
  </nav>
  <main class="container py-4">
    <RouterView />
  </main>
</template>
