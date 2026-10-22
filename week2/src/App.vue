<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const API_BASE = 'https://ec-course-api.hexschool.io/v2';

// 請自行替換 API_PATH
const API_PATH = 'darrenhsu';

const formData = ref({
  username: '',
  password: '',
});

const isAuth = ref(false);
const products = ref([]);
const tempProduct = ref(null);

// 取得後台產品列表
const getData = async () => {
  try {
    const response = await axios.get(`${API_BASE}/api/${API_PATH}/admin/products`);
    products.value = response.data.products;
  } catch (error) {
    console.error(error.response?.data?.message);
  }
};

// 登入成功後，把 token 存進 cookie 並設定到 axios 的 headers，再取得產品、切換到產品畫面
const handleSubmit = async () => {
  try {
    const response = await axios.post(`${API_BASE}/admin/signin`, formData.value);
    const { token, expired } = response.data;
    // expires 要放 GMT 格式的日期字串
    document.cookie = `hexToken=${token}; path=/; expires=${new Date(expired).toUTCString()};`;
    axios.defaults.headers.common.Authorization = token;
    await getData();
    isAuth.value = true;
  } catch (error) {
    alert(`登入失敗：${error.response?.data?.message}`);
  }
};

// 檢查 cookie 裡的 token：驗證通過就直接進產品畫面，沒有 token 或驗證失敗則留在登入畫面
const checkLogin = async () => {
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
    console.error(error.response?.data?.message);
  }
};

onMounted(() => {
  checkLogin();
});
</script>

<template>
  <div v-if="isAuth" class="container">
    <div class="row mt-5">
      <div class="col-md-6">
        <h2>產品列表</h2>
        <table class="table">
          <thead>
            <tr>
              <th>產品名稱</th>
              <th>原價</th>
              <th>售價</th>
              <th>是否啟用</th>
              <th>查看細節</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="products && products.length > 0">
              <tr v-for="item in products" v-bind:key="item.id">
                <td>{{ item.title }}</td>
                <td>{{ item.origin_price }}</td>
                <td>{{ item.price }}</td>
                <td>{{ item.is_enabled ? '啟用' : '未啟用' }}</td>
                <td>
                  <button class="btn btn-primary" v-on:click="tempProduct = item">查看細節</button>
                </td>
              </tr>
            </template>
            <tr v-else>
              <td colspan="5">尚無產品資料</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="col-md-6">
        <h2>單一產品細節</h2>
        <div v-if="tempProduct" class="card mb-3">
          <img v-bind:src="tempProduct.imageUrl" class="card-img-top primary-image" alt="主圖" />
          <div class="card-body">
            <h5 class="card-title">
              {{ tempProduct.title }}
              <span class="badge bg-primary ms-2">{{ tempProduct.category }}</span>
            </h5>
            <p class="card-text">商品描述：{{ tempProduct.description }}</p>
            <p class="card-text">商品內容：{{ tempProduct.content }}</p>
            <div class="d-flex">
              <p class="card-text text-secondary">
                <del>{{ tempProduct.origin_price }}</del>
              </p>
              元 / {{ tempProduct.price }} 元
            </div>
            <h5 class="mt-3">更多圖片：</h5>
            <div class="d-flex flex-wrap">
              <img
                v-for="url in tempProduct.imagesUrl"
                v-bind:key="url"
                v-bind:src="url"
                class="images"
                alt="副圖"
              />
            </div>
          </div>
        </div>
        <p v-else class="text-secondary">請選擇一個商品查看</p>
      </div>
    </div>
  </div>
  <div v-else class="container login">
    <div class="row justify-content-center">
      <h1 class="h3 mb-3 font-weight-normal">請先登入</h1>
      <div class="col-8">
        <form id="form" class="form-signin" v-on:submit.prevent="handleSubmit">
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
</template>
