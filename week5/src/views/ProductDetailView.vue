<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import axios from 'axios';
import { API_BASE, API_PATH } from '../api.js';

const route = useRoute();

const product = ref(null);
const qty = ref(1);

// 加入購物車期間為 true，按鈕停用，避免連點重複加入
const isSubmitting = ref(false);

// 依網址上的產品 id 取得單一產品
const getProduct = async () => {
  try {
    const response = await axios.get(`${API_BASE}/api/${API_PATH}/product/${route.params.id}`);
    product.value = response.data.product;
  } catch (error) {
    console.error(error.response?.data?.message);
  }
};

onMounted(() => {
  getProduct();
});

// 依選擇的數量把目前的產品加入購物車
const addToCart = async () => {
  isSubmitting.value = true;
  try {
    const response = await axios.post(`${API_BASE}/api/${API_PATH}/cart`, {
      data: {
        product_id: product.value.id,
        qty: qty.value,
      },
    });
    alert(response.data.message);
  } catch (error) {
    alert(`加入購物車失敗：${error.response?.data?.message}`);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div v-if="product" class="card mb-3">
    <img :src="product.imageUrl" class="card-img-top primary-image" alt="主圖" />
    <div class="card-body">
      <h5 class="card-title">
        {{ product.title }}
        <span class="badge bg-primary ms-2">{{ product.category }}</span>
      </h5>
      <p class="card-text">商品描述：{{ product.description }}</p>
      <p class="card-text">商品內容：{{ product.content }}</p>
      <div class="d-flex">
        <p class="card-text text-secondary">
          <del>{{ product.origin_price }}</del>
        </p>
        元 / {{ product.price }} 元
      </div>
      <h5 class="mt-3">更多圖片：</h5>
      <div class="d-flex flex-wrap">
        <img v-for="url in product.imagesUrl" :key="url" :src="url" class="images" alt="副圖" />
      </div>
      <div class="d-flex gap-2 mt-4">
        <select v-model="qty" class="form-select w-auto" aria-label="數量">
          <option v-for="num in 10" :key="num" :value="num">{{ num }} {{ product.unit }}</option>
        </select>
        <button type="button" class="btn btn-primary" :disabled="isSubmitting" @click="addToCart">
          加入購物車
        </button>
      </div>
    </div>
  </div>
</template>
