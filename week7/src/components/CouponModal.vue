<script setup>
import { ref, computed, useTemplateRef, onMounted, onBeforeUnmount } from 'vue';
import axios from 'axios';
import { Modal } from 'bootstrap';
import { API_BASE, API_PATH } from '../api.js';
import { useToastStore } from '../stores/toast.js';
import { toDateString, toDueDate } from '../utils/date.js';

const emit = defineEmits(['update']);

const toastStore = useToastStore();

const defaultCoupon = {
  title: '',
  code: '',
  percent: '',
  is_enabled: 0,
};

const tempCoupon = ref({ ...defaultCoupon });

// 到期日欄位的值（YYYY-MM-DD），送出時才換成 API 用的秒數
const dueDate = ref('');

const modalType = ref('');
const modalTitle = computed(() => {
  if (modalType.value === 'edit') return '編輯優惠券';
  if (modalType.value === 'delete') return '刪除優惠券';
  return '新增優惠券';
});

// 送出請求期間為 true，「確認」「刪除」與關閉按鈕停用，避免重複送出
const isSubmitting = ref(false);

const couponModalRef = useTemplateRef('couponModalRef');
let couponModal = null;

// 開啟 Modal：把優惠券複製一份到 tempCoupon；新增時沒有到期日，預設今天
const openModal = (type, item = {}) => {
  modalType.value = type;
  tempCoupon.value = {
    ...defaultCoupon,
    ...item,
    is_enabled: item.is_enabled ? 1 : 0,
  };
  dueDate.value = toDateString(item.due_date ?? Date.now() / 1000);
  couponModal.show();
};

// 新增用 POST、編輯用 PUT（網址帶上優惠券 id）
const updateCouponData = async () => {
  const coupon = {
    ...tempCoupon.value,
    due_date: toDueDate(dueDate.value),
  };
  isSubmitting.value = true;
  try {
    let response;
    if (modalType.value === 'edit') {
      response = await axios.put(
        `${API_BASE}/api/${API_PATH}/admin/coupon/${tempCoupon.value.id}`,
        {
          data: coupon,
        },
      );
    } else {
      response = await axios.post(`${API_BASE}/api/${API_PATH}/admin/coupon`, {
        data: coupon,
      });
    }
    couponModal.hide();
    toastStore.pushMessage('success', response.data.message);
    emit('update');
  } catch (error) {
    toastStore.pushMessage('danger', `${modalTitle.value}失敗：${error.response?.data?.message}`);
  } finally {
    isSubmitting.value = false;
  }
};

const delCouponData = async () => {
  isSubmitting.value = true;
  try {
    const response = await axios.delete(
      `${API_BASE}/api/${API_PATH}/admin/coupon/${tempCoupon.value.id}`,
    );
    couponModal.hide();
    toastStore.pushMessage('success', response.data.message);
    emit('update');
  } catch (error) {
    toastStore.pushMessage('danger', `${modalTitle.value}失敗：${error.response?.data?.message}`);
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(() => {
  couponModal = new Modal(couponModalRef.value, {
    keyboard: false,
    backdrop: 'static',
  });
});

// Modal 開著時換頁（例如按上一頁），遮罩會留在下一頁、整頁點不到，所以元件移除前先關閉
onBeforeUnmount(() => {
  couponModal.hide();
});

defineExpose({ openModal });
</script>

<template>
  <div
    id="couponModal"
    ref="couponModalRef"
    class="modal fade"
    tabindex="-1"
    aria-labelledby="couponModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog">
      <div class="modal-content border-0">
        <div
          class="modal-header text-white"
          :class="modalType === 'delete' ? 'bg-danger' : 'bg-dark'"
        >
          <h5 id="couponModalLabel" class="modal-title">
            <span>{{ modalTitle }}</span>
          </h5>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
            :disabled="isSubmitting"
          ></button>
        </div>
        <div class="modal-body">
          <p v-if="modalType === 'delete'" class="h4">
            確定要刪除
            <span class="text-danger">{{ tempCoupon.title }}</span>
            嗎？
          </p>
          <template v-else>
            <div class="mb-3">
              <label for="title" class="form-label">標題</label>
              <input
                id="title"
                type="text"
                class="form-control"
                placeholder="請輸入標題"
                v-model="tempCoupon.title"
              />
            </div>
            <div class="mb-3">
              <label for="code" class="form-label">優惠碼</label>
              <input
                id="code"
                type="text"
                class="form-control"
                placeholder="請輸入優惠碼"
                v-model="tempCoupon.code"
              />
            </div>
            <div class="mb-3">
              <label for="due_date" class="form-label">到期日</label>
              <input id="due_date" type="date" class="form-control" v-model="dueDate" />
            </div>
            <div class="mb-3">
              <label for="percent" class="form-label">折扣百分比</label>
              <input
                id="percent"
                type="number"
                min="0"
                max="100"
                class="form-control"
                placeholder="請輸入折扣百分比"
                v-model="tempCoupon.percent"
              />
            </div>
            <div class="form-check">
              <input
                id="is_enabled"
                class="form-check-input"
                type="checkbox"
                v-model="tempCoupon.is_enabled"
                :true-value="1"
                :false-value="0"
              />
              <label class="form-check-label" for="is_enabled">是否啟用</label>
            </div>
          </template>
        </div>
        <div class="modal-footer">
          <button
            type="button"
            class="btn btn-outline-secondary"
            data-bs-dismiss="modal"
            :disabled="isSubmitting"
          >
            取消
          </button>
          <button
            v-if="modalType === 'delete'"
            type="button"
            class="btn btn-danger"
            :disabled="isSubmitting"
            @click="delCouponData"
          >
            刪除
          </button>
          <button
            v-else
            type="button"
            class="btn btn-primary"
            :disabled="isSubmitting"
            @click="updateCouponData"
          >
            確認
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
