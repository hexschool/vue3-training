<script setup>
import { ref, useTemplateRef, onMounted } from 'vue';
import axios from 'axios';
import { API_BASE, API_PATH } from '../../api.js';
import UserProductModal from '../../components/UserProductModal.vue';
import { useToastStore } from '../../stores/toast.js';

const toastStore = useToastStore();

const products = ref([]);
const product = ref({});
const isLoading = ref(false);

const userProductModalRef = useTemplateRef('userProductModalRef');

// 取得前台的全部產品（不分頁）
const getProducts = async () => {
  isLoading.value = true;
  try {
    const response = await axios.get(`${API_BASE}/api/${API_PATH}/products/all`);
    products.value = response.data.products;
  } catch (error) {
    console.error(error.response?.data?.message);
  } finally {
    isLoading.value = false;
  }
};

const getProduct = async (id) => {
  isLoading.value = true;
  try {
    const response = await axios.get(`${API_BASE}/api/${API_PATH}/product/${id}`);
    product.value = response.data.product;
    userProductModalRef.value.openModal();
  } catch (error) {
    toastStore.pushMessage('danger', `取得產品失敗：${error.response?.data?.message}`);
  } finally {
    isLoading.value = false;
  }
};

const addToCart = async (id, qty = 1) => {
  isLoading.value = true;
  try {
    const response = await axios.post(`${API_BASE}/api/${API_PATH}/cart`, {
      data: {
        product_id: id,
        qty,
      },
    });
    toastStore.pushMessage('success', response.data.message);
    userProductModalRef.value.hideModal();
  } catch (error) {
    toastStore.pushMessage('danger', `加入購物車失敗：${error.response?.data?.message}`);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  getProducts();
});
</script>

<template>
  <!-- Modal 開著時 Bootstrap 會把焦點留在 Modal 裡，關掉 loading 的同一個功能，避免兩邊互相搶焦點 -->
  <VueLoading :active="isLoading" :enforce-focus="false" />
  <h2 class="mb-4">產品列表</h2>
  <UserProductModal
    ref="userProductModalRef"
    :product="product"
    :is-loading="isLoading"
    @add-to-cart="addToCart"
  />
  <table class="table align-middle">
    <thead>
      <tr>
        <th>圖片</th>
        <th>商品名稱</th>
        <th>價格</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="item in products" :key="item.id">
        <td style="width: 200px">
          <div
            style="height: 100px; background-size: cover; background-position: center"
            :style="{ backgroundImage: `url(${item.imageUrl})` }"
          ></div>
        </td>
        <td>
          <RouterLink :to="`/product/${item.id}`">{{ item.title }}</RouterLink>
        </td>
        <td>
          <div v-if="!item.price" class="h5">{{ item.origin_price }} 元</div>
          <del v-if="item.price" class="h6">原價 {{ item.origin_price }} 元</del>
          <div v-if="item.price" class="h5">現在只要 {{ item.price }} 元</div>
        </td>
        <td>
          <div class="btn-group btn-group-sm">
            <button
              type="button"
              class="btn btn-outline-secondary"
              :disabled="isLoading"
              @click="getProduct(item.id)"
            >
              查看更多
            </button>
            <button
              type="button"
              class="btn btn-outline-danger"
              :disabled="isLoading"
              @click="addToCart(item.id)"
            >
              加到購物車
            </button>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</template>
