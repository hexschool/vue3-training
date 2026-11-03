<script setup>
import { ref, useTemplateRef, onMounted } from 'vue';
import axios from 'axios';
import { API_BASE, API_PATH } from './api.js';
import ProductModal from './components/ProductModal.vue';
import ProductPagination from './components/ProductPagination.vue';

const formData = ref({
  username: '',
  password: '',
});

const isAuth = ref(false);
const products = ref([]);
const pagination = ref({});

const productModalRef = useTemplateRef('productModalRef');

// 取得後台產品列表的第 page 頁
const getData = async (page = 1) => {
  try {
    const response = await axios.get(`${API_BASE}/api/${API_PATH}/admin/products?page=${page}`);
    products.value = response.data.products;
    pagination.value = response.data.pagination;
  } catch (error) {
    console.error(error.response?.data?.message);
  }
};

// 登入成功後，把 token 存進 cookie 並設定到 axios 的 headers，再取得產品、切換到產品畫面
const handleSubmit = async () => {
  try {
    const response = await axios.post(`${API_BASE}/admin/signin`, formData.value);
    const { token, expired } = response.data;
    document.cookie = `hexToken=${token}; path=/; expires=${new Date(expired).toUTCString()};`;
    axios.defaults.headers.common.Authorization = token;
    await getData();
    isAuth.value = true;
  } catch (error) {
    alert(`登入失敗：${error.response?.data?.message}`);
  }
};

// 檢查 cookie 裡的 token：驗證通過就直接進產品畫面，沒有 token 或驗證失敗則留在登入畫面
const checkAdmin = async () => {
  const token = document.cookie
    .split('; ')
    .find((row) => row.startsWith('hexToken='))
    ?.split('=')[1];
  if (!token) return;

  axios.defaults.headers.common.Authorization = token;
  try {
    await axios.post(`${API_BASE}/api/user/check`);
    await getData();
    isAuth.value = true;
  } catch (error) {
    // token 已失效：清掉 cookie 與 axios headers，避免下次還拿舊 token 驗證
    document.cookie = 'hexToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
    delete axios.defaults.headers.common.Authorization;
    console.error(error.response?.data?.message);
  }
};

// 開啟產品 Modal：呼叫 ProductModal 元件以 defineExpose 公開的 openModal
const openModal = (type, item) => {
  productModalRef.value.openModal(type, item);
};

onMounted(() => {
  checkAdmin();
});
</script>

<template>
  <div v-if="isAuth">
    <div class="container">
      <div class="text-end mt-4">
        <button class="btn btn-primary" @click="openModal('new')">建立新的產品</button>
      </div>
      <table class="table mt-4">
        <thead>
          <tr>
            <th width="120">分類</th>
            <th>產品名稱</th>
            <th width="120" class="text-end">原價</th>
            <th width="120" class="text-end">售價</th>
            <th width="100">是否啟用</th>
            <th width="120">編輯</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in products" :key="item.id">
            <td>{{ item.category }}</td>
            <td>{{ item.title }}</td>
            <td class="text-end">{{ item.origin_price }}</td>
            <td class="text-end">{{ item.price }}</td>
            <td>
              <span v-if="item.is_enabled" class="text-success">啟用</span>
              <span v-else class="text-danger">未啟用</span>
            </td>
            <td>
              <div class="btn-group">
                <button
                  type="button"
                  class="btn btn-outline-primary btn-sm"
                  @click="openModal('edit', item)"
                >
                  編輯
                </button>
                <button
                  type="button"
                  class="btn btn-outline-danger btn-sm"
                  @click="openModal('delete', item)"
                >
                  刪除
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <ProductPagination :pagination="pagination" @change-page="getData" />
    </div>
  </div>
  <div v-else class="container login">
    <div class="row justify-content-center">
      <h1 class="h3 mb-3 font-weight-normal">請先登入</h1>
      <div class="col-8">
        <form id="form" class="form-signin" @submit.prevent="handleSubmit">
          <div class="form-floating mb-3">
            <input
              type="email"
              class="form-control"
              id="username"
              placeholder="name@example.com"
              v-model="formData.username"
              required
              autofocus
            />
            <label for="username">Email address</label>
          </div>
          <div class="form-floating">
            <input
              type="password"
              class="form-control"
              id="password"
              placeholder="Password"
              v-model="formData.password"
              required
            />
            <label for="password">Password</label>
          </div>
          <button class="btn btn-lg btn-primary w-100 mt-3" type="submit">登入</button>
        </form>
      </div>
    </div>
    <p class="mt-5 mb-3 text-muted">&copy; 2026~∞ - 六角學院</p>
  </div>
  <ProductModal ref="productModalRef" @update="getData(pagination.current_page)" />
</template>
