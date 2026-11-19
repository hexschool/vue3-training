<script setup>
import { ref, useTemplateRef, onMounted } from 'vue';
import axios from 'axios';
import { API_BASE, API_PATH } from '../../api.js';
import ProductModal from '../../components/ProductModal.vue';
import BasePagination from '../../components/BasePagination.vue';
import { useToastStore } from '../../stores/toast.js';

const toastStore = useToastStore();

const products = ref([]);
const pagination = ref({});

const productModalRef = useTemplateRef('productModalRef');

// 取得後台產品列表的第 page 頁
const getData = async (page = 1) => {
  try {
    const response = await axios.get(`${API_BASE}/api/${API_PATH}/admin/products?page=${page}`);
    // token 失效時 API 仍回 HTTP 200（success 為 false、沒有 products 與 pagination），不會進到 catch；
    // 直接賦值會讓 pagination 變成 undefined，分頁元件 render 時出錯，之後連登出都無法換頁
    if (!response.data.success) {
      toastStore.pushMessage('danger', `取得產品失敗：${response.data.message}`);
      return;
    }
    products.value = response.data.products;
    pagination.value = response.data.pagination;
  } catch (error) {
    console.error(error.response?.data?.message);
  }
};

// 開啟產品 Modal：呼叫 ProductModal 元件以 defineExpose 公開的 openModal
const openModal = (type, item) => {
  productModalRef.value.openModal(type, item);
};

onMounted(() => {
  getData();
});
</script>

<template>
  <div class="text-end">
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
  <BasePagination :pagination="pagination" @change-page="getData" />
  <ProductModal ref="productModalRef" @update="getData(pagination.current_page)" />
</template>
