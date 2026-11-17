<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, onBeforeRouteUpdate } from 'vue-router';
import axios from 'axios';
import { API_BASE, API_PATH } from '../../api.js';
import { useToastStore } from '../../stores/toast.js';

const route = useRoute();
const toastStore = useToastStore();

const product = ref(null);
const qty = ref(1);

// 請求結束後沒有拿到產品（id 不存在或請求失敗）時為 true，顯示「找不到這個產品」
const isNotFound = ref(false);

// 請求期間為 true：顯示 loading，加入購物車的按鈕停用，避免連點重複加入
const isLoading = ref(false);

// 依產品 id 取得單一產品，換產品時數量也重設回 1
const getProduct = async (id) => {
  isLoading.value = true;
  try {
    const response = await axios.get(`${API_BASE}/api/${API_PATH}/product/${id}`);
    // id 不存在時 API 仍回 HTTP 200（success 為 false、沒有 product），不會進到 catch
    product.value = response.data.product ?? null;
    qty.value = 1;
  } catch (error) {
    product.value = null;
    console.error(error.response?.data?.message);
  } finally {
    isLoading.value = false;
  }
  isNotFound.value = !product.value;
};

onMounted(() => {
  getProduct(route.params.id);
});

// 從 /product/A 切到 /product/B 時，Vue Router 會沿用同一個元件、不會再觸發 onMounted，
// 所以要在路由參數變動時重新取得產品
onBeforeRouteUpdate((to) => {
  getProduct(to.params.id);
});

// 依選擇的數量把目前的產品加入購物車
const addToCart = async () => {
  isLoading.value = true;
  try {
    const response = await axios.post(`${API_BASE}/api/${API_PATH}/cart`, {
      data: {
        product_id: product.value.id,
        qty: qty.value,
      },
    });
    toastStore.pushMessage('success', response.data.message);
  } catch (error) {
    toastStore.pushMessage('danger', `加入購物車失敗：${error.response?.data?.message}`);
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <VueLoading :active="isLoading" />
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
        <button type="button" class="btn btn-primary" :disabled="isLoading" @click="addToCart">
          加入購物車
        </button>
      </div>
    </div>
  </div>
  <div v-else-if="isNotFound" class="py-5 text-center">
    <h1 class="mb-3">找不到這個產品</h1>
    <RouterLink class="btn btn-primary" to="/products">回到產品列表</RouterLink>
  </div>
</template>
