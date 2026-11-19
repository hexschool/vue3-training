<script setup>
import { ref, computed, useTemplateRef, onMounted } from 'vue';
import axios from 'axios';
import { API_BASE, API_PATH } from '../../api.js';
import { useToastStore } from '../../stores/toast.js';

const toastStore = useToastStore();

const cart = ref(null);
const isLoading = ref(false);

// 購物車還沒取得或沒有產品時，「清空購物車」與「送出訂單」停用
const isCartEmpty = computed(() => !cart.value || cart.value.carts.length === 0);

const createEmptyForm = () => ({
  user: {
    name: '',
    email: '',
    tel: '',
    address: '',
  },
  message: '',
});
const form = ref(createEmptyForm());

const formRef = useTemplateRef('formRef');

const getCart = async () => {
  isLoading.value = true;
  try {
    const response = await axios.get(`${API_BASE}/api/${API_PATH}/cart`);
    cart.value = response.data.data;
  } catch (error) {
    console.error(error.response?.data?.message);
  } finally {
    isLoading.value = false;
  }
};

const updateCartItem = async (item, event) => {
  const input = event.target;
  const qty = Number(input.value);
  if (!Number.isInteger(qty) || qty < 1) {
    input.value = item.qty;
    return;
  }
  // isLoading 改變時頁面會重新 render、此時數量欄會變回 item.qty，所以送出前先改成新的數量
  item.qty = qty;
  isLoading.value = true;
  try {
    await axios.put(`${API_BASE}/api/${API_PATH}/cart/${item.id}`, {
      data: {
        product_id: item.product_id,
        qty,
      },
    });
    await getCart();
  } catch (error) {
    toastStore.pushMessage('danger', `修改數量失敗：${error.response?.data?.message}`);
    await getCart();
  } finally {
    isLoading.value = false;
  }
};

const removeCartItem = async (id) => {
  isLoading.value = true;
  try {
    await axios.delete(`${API_BASE}/api/${API_PATH}/cart/${id}`);
    await getCart();
  } catch (error) {
    toastStore.pushMessage('danger', `刪除失敗：${error.response?.data?.message}`);
  } finally {
    isLoading.value = false;
  }
};

const clearCart = async () => {
  isLoading.value = true;
  try {
    await axios.delete(`${API_BASE}/api/${API_PATH}/carts`);
    await getCart();
  } catch (error) {
    toastStore.pushMessage('danger', `清空購物車失敗：${error.response?.data?.message}`);
  } finally {
    isLoading.value = false;
  }
};

// VForm 驗證通過才會呼叫；送出成功後清空表單，並重新取得購物車
const createOrder = async () => {
  isLoading.value = true;
  try {
    const response = await axios.post(`${API_BASE}/api/${API_PATH}/order`, {
      data: form.value,
    });
    toastStore.pushMessage('success', response.data.message);
    // 在欄位裡按 Enter 送出時焦點還在欄位上，清空後離開欄位會觸發驗證、顯示「為必填」，所以先讓它失焦
    document.activeElement.blur();
    // 只清空資料的話，必填欄位會馬上顯示錯誤，所以要同時呼叫 resetForm() 清掉驗證狀態
    form.value = createEmptyForm();
    formRef.value.resetForm();
    await getCart();
  } catch (error) {
    toastStore.pushMessage('danger', `送出訂單失敗：${error.response?.data?.message}`);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  getCart();
});
</script>

<template>
  <VueLoading :active="isLoading" :enforce-focus="false" />
  <h2 class="mb-4">購物車</h2>
  <!-- 購物車列表 -->
  <div class="text-end">
    <button
      class="btn btn-outline-danger"
      type="button"
      :disabled="isLoading || isCartEmpty"
      @click="clearCart"
    >
      清空購物車
    </button>
  </div>
  <table v-if="cart" class="table align-middle">
    <thead>
      <tr>
        <th></th>
        <th>品名</th>
        <th style="width: 150px">數量/單位</th>
        <th>單價</th>
        <th>小計</th>
      </tr>
    </thead>
    <tbody>
      <template v-if="cart.carts.length > 0">
        <tr v-for="item in cart.carts" :key="item.id">
          <td>
            <button
              type="button"
              class="btn btn-outline-danger btn-sm"
              :disabled="isLoading"
              @click="removeCartItem(item.id)"
            >
              x
            </button>
          </td>
          <td>
            {{ item.product.title }}
            <div v-if="item.coupon" class="text-success">已套用優惠券</div>
          </td>
          <td>
            <div class="input-group input-group-sm">
              <input
                min="1"
                type="number"
                class="form-control"
                :aria-label="`${item.product.title} 數量`"
                :value="item.qty"
                :disabled="isLoading"
                @change="updateCartItem(item, $event)"
              />
              <span class="input-group-text">{{ item.product.unit }}</span>
            </div>
          </td>
          <td class="text-end">{{ item.product.price }}</td>
          <td class="text-end">
            <small v-if="cart.final_total !== cart.total" class="text-success">折扣價：</small>
            {{ item.final_total }}
          </td>
        </tr>
      </template>
      <tr v-else>
        <td colspan="5" class="text-center text-secondary">購物車沒有產品</td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <td colspan="4" class="text-end">總計</td>
        <td class="text-end">{{ cart.total }}</td>
      </tr>
      <tr v-if="cart.final_total !== cart.total">
        <td colspan="4" class="text-end text-success">折扣價</td>
        <td class="text-end text-success">{{ cart.final_total }}</td>
      </tr>
    </tfoot>
  </table>
  <div class="my-5 row justify-content-center">
    <VForm ref="formRef" v-slot="{ errors }" class="col-md-6" @submit="createOrder">
      <div class="mb-3">
        <label for="email" class="form-label">Email</label>
        <VField
          id="email"
          v-model="form.user.email"
          name="email"
          label="Email"
          type="email"
          class="form-control"
          :class="{ 'is-invalid': errors['email'] }"
          placeholder="請輸入 Email"
          rules="required|email"
        />
        <ErrorMessage name="email" class="invalid-feedback" />
      </div>

      <div class="mb-3">
        <label for="name" class="form-label">收件人姓名</label>
        <VField
          id="name"
          v-model="form.user.name"
          name="name"
          label="姓名"
          type="text"
          class="form-control"
          :class="{ 'is-invalid': errors['name'] }"
          placeholder="請輸入姓名"
          rules="required"
        />
        <ErrorMessage name="name" class="invalid-feedback" />
      </div>

      <div class="mb-3">
        <label for="tel" class="form-label">收件人電話</label>
        <VField
          id="tel"
          v-model="form.user.tel"
          name="tel"
          label="電話"
          type="tel"
          class="form-control"
          :class="{ 'is-invalid': errors['tel'] }"
          placeholder="請輸入電話"
          rules="required|min:8"
        />
        <ErrorMessage name="tel" class="invalid-feedback" />
      </div>

      <div class="mb-3">
        <label for="address" class="form-label">收件人地址</label>
        <VField
          id="address"
          v-model="form.user.address"
          name="address"
          label="地址"
          type="text"
          class="form-control"
          :class="{ 'is-invalid': errors['address'] }"
          placeholder="請輸入地址"
          rules="required"
        />
        <ErrorMessage name="address" class="invalid-feedback" />
      </div>

      <div class="mb-3">
        <label for="message" class="form-label">留言</label>
        <textarea
          id="message"
          v-model="form.message"
          class="form-control"
          cols="30"
          rows="10"
        ></textarea>
      </div>
      <div class="text-end">
        <button type="submit" class="btn btn-danger" :disabled="isLoading || isCartEmpty">
          送出訂單
        </button>
      </div>
    </VForm>
  </div>
</template>
