<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { API_BASE } from '../api.js';
import { useToastStore } from '../stores/toast.js';

const router = useRouter();
const toastStore = useToastStore();

const isLoading = ref(false);

// 驗證通過才會呼叫：values 是 { username, password }，成功時把 token 存進 cookie 再轉到後台
const handleSubmit = async (values) => {
  isLoading.value = true;
  try {
    const response = await axios.post(`${API_BASE}/admin/signin`, values);
    const { token, expired } = response.data;
    document.cookie = `hexToken=${token}; path=/; expires=${new Date(expired).toUTCString()};`;
    router.push('/admin/products');
  } catch (error) {
    toastStore.pushMessage('danger', `登入失敗：${error.response?.data?.message}`);
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <VueLoading :active="isLoading" />
  <div class="container login">
    <div class="row justify-content-center">
      <h1 class="h3 mb-3 font-weight-normal">請先登入</h1>
      <div class="col-8">
        <VForm v-slot="{ errors }" class="form-signin" @submit="handleSubmit">
          <div class="form-floating mb-3">
            <VField
              id="username"
              name="username"
              label="帳號"
              type="email"
              class="form-control"
              :class="{ 'is-invalid': errors['username'] }"
              placeholder="name@example.com"
              rules="required|email"
              autofocus
            />
            <label for="username">Email address</label>
            <ErrorMessage name="username" class="invalid-feedback" />
          </div>
          <div class="form-floating">
            <VField
              id="password"
              name="password"
              label="密碼"
              type="password"
              class="form-control"
              :class="{ 'is-invalid': errors['password'] }"
              placeholder="Password"
              rules="required"
            />
            <label for="password">Password</label>
            <ErrorMessage name="password" class="invalid-feedback" />
          </div>
          <button class="btn btn-lg btn-primary w-100 mt-3" type="submit" :disabled="isLoading">
            登入
          </button>
          <RouterLink class="d-block mt-3" to="/">回前台</RouterLink>
        </VForm>
      </div>
    </div>
    <p class="mt-5 mb-3 text-muted">&copy; 2026~∞ - 六角學院</p>
  </div>
</template>
