<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { API_BASE } from '../api.js';
import { useToastStore } from '../stores/toast.js';

const router = useRouter();
const toastStore = useToastStore();

const isLoggingOut = ref(false);

// 不論登出 API 成功與否，都清掉 cookie 與 axios headers，再回到登入頁：
// token 已失效時 API 會回 400，若只在成功時清除，使用者會卡在後台登不出去
const logout = async () => {
  isLoggingOut.value = true;
  try {
    const response = await axios.post(`${API_BASE}/logout`);
    toastStore.pushMessage('success', response.data.message);
  } catch (error) {
    console.error(error.response?.data?.message);
  } finally {
    document.cookie = 'hexToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
    delete axios.defaults.headers.common.Authorization;
    isLoggingOut.value = false;
    router.push('/login');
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
