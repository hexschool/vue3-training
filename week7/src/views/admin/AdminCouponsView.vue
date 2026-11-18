<script setup>
import { ref, useTemplateRef, onMounted } from 'vue';
import axios from 'axios';
import { API_BASE, API_PATH } from '../../api.js';
import { toDateString } from '../../utils/date.js';
import CouponModal from '../../components/CouponModal.vue';
import BasePagination from '../../components/BasePagination.vue';
import { useToastStore } from '../../stores/toast.js';

const toastStore = useToastStore();

const coupons = ref([]);
const pagination = ref({});

const couponModalRef = useTemplateRef('couponModalRef');

// 取得優惠券列表的第 page 頁
const getCoupons = async (page = 1) => {
  try {
    const response = await axios.get(`${API_BASE}/api/${API_PATH}/admin/coupons?page=${page}`);
    // token 失效時 API 仍回 HTTP 200（success 為 false），不會進到 catch，原因同 AdminProductsView
    if (!response.data.success) {
      toastStore.pushMessage('danger', `取得優惠券失敗：${response.data.message}`);
      return;
    }
    coupons.value = response.data.coupons;
    pagination.value = response.data.pagination;
  } catch (error) {
    console.error(error.response?.data?.message);
  }
};

const openModal = (type, item) => {
  couponModalRef.value.openModal(type, item);
};

onMounted(() => {
  getCoupons();
});
</script>

<template>
  <div class="text-end">
    <button class="btn btn-primary" @click="openModal('new')">建立新的優惠券</button>
  </div>
  <table class="table mt-4">
    <thead>
      <tr>
        <th>名稱</th>
        <th width="160">優惠碼</th>
        <th width="120" class="text-end">折扣百分比</th>
        <th width="120">到期日</th>
        <th width="100">是否啟用</th>
        <th width="120">編輯</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="item in coupons" :key="item.id">
        <td>{{ item.title }}</td>
        <td>{{ item.code }}</td>
        <td class="text-end">{{ item.percent }}%</td>
        <td>{{ toDateString(item.due_date) }}</td>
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
  <BasePagination :pagination="pagination" @change-page="getCoupons" />
  <CouponModal ref="couponModalRef" @update="getCoupons(pagination.current_page)" />
</template>
