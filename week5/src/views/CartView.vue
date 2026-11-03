<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { API_BASE, API_PATH } from '../api.js';

// 取得之前是 null、不顯示表格，載入中或請求失敗時不會顯示「購物車沒有產品」
const cart = ref(null);

// 取得購物車：carts 裡每一筆的 total 是小計，外層的 total 是總計
const getCart = async () => {
  try {
    const response = await axios.get(`${API_BASE}/api/${API_PATH}/cart`);
    cart.value = response.data.data;
  } catch (error) {
    console.error(error.response?.data?.message);
  }
};

onMounted(() => {
  getCart();
});
</script>

<template>
  <h2 class="mb-4">購物車</h2>
  <table v-if="cart" class="table align-middle">
    <thead>
      <tr>
        <th>品名</th>
        <th width="150">數量／單位</th>
        <th width="120" class="text-end">單價</th>
        <th width="120" class="text-end">小計</th>
      </tr>
    </thead>
    <tbody>
      <template v-if="cart.carts.length > 0">
        <tr v-for="item in cart.carts" :key="item.id">
          <td>{{ item.product.title }}</td>
          <td>{{ item.qty }} / {{ item.product.unit }}</td>
          <td class="text-end">{{ item.product.price }}</td>
          <td class="text-end">{{ item.total }}</td>
        </tr>
      </template>
      <tr v-else>
        <td colspan="4" class="text-center text-secondary">購物車沒有產品</td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <td colspan="3" class="text-end">總計</td>
        <td class="text-end">{{ cart.total }}</td>
      </tr>
    </tfoot>
  </table>
</template>
