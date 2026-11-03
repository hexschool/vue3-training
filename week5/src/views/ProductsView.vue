<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { API_BASE, API_PATH } from '../api.js';

const products = ref([]);

// 取得前台的全部產品（不分頁）
const getProducts = async () => {
  try {
    const response = await axios.get(`${API_BASE}/api/${API_PATH}/products/all`);
    products.value = response.data.products;
  } catch (error) {
    console.error(error.response?.data?.message);
  }
};

onMounted(() => {
  getProducts();
});
</script>

<template>
  <h2 class="mb-4">產品列表</h2>
  <div class="row">
    <div v-for="item in products" :key="item.id" class="col-md-4 mb-3">
      <div class="card">
        <img :src="item.imageUrl" class="card-img-top" :alt="item.title" />
        <div class="card-body">
          <h5 class="card-title">{{ item.title }}</h5>
          <p class="card-text">{{ item.description }}</p>
          <p class="card-text"><strong>售價：</strong>{{ item.price }} 元</p>
          <p class="card-text">
            <small class="text-secondary">單位：{{ item.unit }}</small>
          </p>
          <RouterLink class="btn btn-primary" :to="`/product/${item.id}`">查看更多</RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
