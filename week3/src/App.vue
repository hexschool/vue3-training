<script setup>
import { ref, computed, useTemplateRef, onMounted } from 'vue';
import axios from 'axios';
import { Modal } from 'bootstrap';

const API_BASE = 'https://ec-course-api.hexschool.io/v2';

// 請自行替換 API_PATH
const API_PATH = '';

const formData = ref({
  username: '',
  password: '',
});

const isAuth = ref(false);
const products = ref([]);

const defaultProduct = {
  imageUrl: '',
  title: '',
  category: '',
  unit: '',
  origin_price: '',
  price: '',
  description: '',
  content: '',
  is_enabled: 0,
  imagesUrl: [],
};

const tempProduct = ref({ ...defaultProduct });

const modalType = ref('');
const modalTitle = computed(() => {
  if (modalType.value === 'edit') return '編輯產品';
  if (modalType.value === 'delete') return '刪除產品';
  return '新增產品';
});

// 送出請求期間為 true，「確認」「刪除」按鈕停用，避免連點重複送出
const isSubmitting = ref(false);

const productModalRef = useTemplateRef('productModalRef');
let productModal = null;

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
    document.cookie = `hexToken=${token}; path=/; expires=${new Date(expired).toUTCString()};`;
    axios.defaults.headers.common.Authorization = token;
    await getData();
    isAuth.value = true;
  } catch (error) {
    alert(`登入失敗：${error.response?.data?.message}`);
  }
};

// 檢查 cookie 裡的 token：驗證通過就直接進產品畫面，沒有 token 或驗證失敗則留在登入畫面
const checkAdmin = async () => {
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
    // token 已失效：清掉 cookie 與 axios headers，避免下次還拿舊 token 驗證
    document.cookie = 'hexToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
    delete axios.defaults.headers.common.Authorization;
    console.error(error.response?.data?.message);
  }
};

// 開啟 Modal：把產品複製一份到 tempProduct，在 Modal 裡修改到一半按「取消」時，
// 列表的資料才不會跟著變
const openModal = (type, item = {}) => {
  modalType.value = type;
  tempProduct.value = {
    ...defaultProduct,
    ...item,
    // 展開只複製第一層，副圖陣列要另外複製一份，否則 Modal 裡對副圖的修改
    // 會改到原本的陣列（列表那一筆，或新增時的 defaultProduct）
    imagesUrl: [...(item.imagesUrl ?? [])],
    is_enabled: item.is_enabled ? 1 : 0,
  };
  productModal.show();
};

// 新增用 POST、編輯用 PUT（網址帶上產品 id），成功後關閉 Modal 並重新取得產品列表；
const updateProductData = async () => {
  const product = {
    ...tempProduct.value,
    imagesUrl: tempProduct.value.imagesUrl.filter((url) => url !== ''),
  };
  isSubmitting.value = true;
  try {
    if (modalType.value === 'edit') {
      await axios.put(`${API_BASE}/api/${API_PATH}/admin/product/${tempProduct.value.id}`, {
        data: product,
      });
    } else {
      await axios.post(`${API_BASE}/api/${API_PATH}/admin/product`, {
        data: product,
      });
    }
    productModal.hide();
    await getData();
  } catch (error) {
    alert(`${modalTitle.value}失敗：${error.response?.data?.message}`);
  } finally {
    isSubmitting.value = false;
  }
};

// 刪除產品，成功後關閉 Modal 並重新取得產品列表
const delProductData = async () => {
  isSubmitting.value = true;
  try {
    await axios.delete(`${API_BASE}/api/${API_PATH}/admin/product/${tempProduct.value.id}`);
    productModal.hide();
    await getData();
  } catch (error) {
    alert(`${modalTitle.value}失敗：${error.response?.data?.message}`);
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(() => {
  productModal = new Modal(productModalRef.value, {
    keyboard: false,
  });
  checkAdmin();
});
</script>

<template>
  <div v-if="isAuth">
    <div class="container">
      <div class="text-end mt-4">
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
    </div>
  </div>
  <div v-else class="container login">
    <div class="row justify-content-center">
      <h1 class="h3 mb-3 font-weight-normal">請先登入</h1>
      <div class="col-8">
        <form id="form" class="form-signin" @submit.prevent="handleSubmit">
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
  <div
    id="productModal"
    ref="productModalRef"
    class="modal fade"
    tabindex="-1"
    aria-labelledby="productModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-xl">
      <div class="modal-content border-0">
        <div
          class="modal-header text-white"
          :class="modalType === 'delete' ? 'bg-danger' : 'bg-dark'"
        >
          <h5 id="productModalLabel" class="modal-title">
            <span>{{ modalTitle }}</span>
          </h5>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
          ></button>
        </div>
        <div class="modal-body">
          <p v-if="modalType === 'delete'" class="h4">
            確定要刪除
            <span class="text-danger">{{ tempProduct.title }}</span>
            嗎？
          </p>
          <div v-else class="row">
            <div class="col-sm-4">
              <div class="mb-2">
                <div class="mb-3">
                  <label for="imageUrl" class="form-label">輸入圖片網址</label>
                  <input
                    id="imageUrl"
                    type="text"
                    class="form-control"
                    placeholder="請輸入圖片連結"
                    v-model="tempProduct.imageUrl"
                  />
                </div>
                <img class="img-fluid" :src="tempProduct.imageUrl" alt="" />
              </div>
              <!-- key 不能用 url：輸入時 url 會變，Vue 會重建整個區塊導致輸入框失去焦點 -->
              <div v-for="(url, index) in tempProduct.imagesUrl" :key="index" class="mb-2">
                <div class="mb-3">
                  <label :for="`imagesUrl${index}`" class="form-label">
                    副圖網址 {{ index + 1 }}
                  </label>
                  <input
                    :id="`imagesUrl${index}`"
                    type="text"
                    class="form-control"
                    placeholder="請輸入圖片連結"
                    v-model="tempProduct.imagesUrl[index]"
                  />
                </div>
                <img class="img-fluid" :src="url" alt="" />
              </div>
              <div
                v-if="
                  tempProduct.imagesUrl.length === 0 ||
                  tempProduct.imagesUrl[tempProduct.imagesUrl.length - 1]
                "
              >
                <button
                  class="btn btn-outline-primary btn-sm d-block w-100"
                  @click="tempProduct.imagesUrl.push('')"
                >
                  新增圖片
                </button>
              </div>
              <div v-if="tempProduct.imagesUrl.length > 0">
                <button
                  class="btn btn-outline-danger btn-sm d-block w-100"
                  @click="tempProduct.imagesUrl.pop()"
                >
                  刪除圖片
                </button>
              </div>
            </div>
            <div class="col-sm-8">
              <div class="mb-3">
                <label for="title" class="form-label">標題</label>
                <input
                  id="title"
                  type="text"
                  class="form-control"
                  placeholder="請輸入標題"
                  v-model="tempProduct.title"
                />
              </div>

              <div class="row">
                <div class="mb-3 col-md-6">
                  <label for="category" class="form-label">分類</label>
                  <input
                    id="category"
                    type="text"
                    class="form-control"
                    placeholder="請輸入分類"
                    v-model="tempProduct.category"
                  />
                </div>
                <div class="mb-3 col-md-6">
                  <label for="unit" class="form-label">單位</label>
                  <input
                    id="unit"
                    type="text"
                    class="form-control"
                    placeholder="請輸入單位"
                    v-model="tempProduct.unit"
                  />
                </div>
              </div>

              <div class="row">
                <div class="mb-3 col-md-6">
                  <label for="origin_price" class="form-label">原價</label>
                  <input
                    id="origin_price"
                    type="number"
                    min="0"
                    class="form-control"
                    placeholder="請輸入原價"
                    v-model="tempProduct.origin_price"
                  />
                </div>
                <div class="mb-3 col-md-6">
                  <label for="price" class="form-label">售價</label>
                  <input
                    id="price"
                    type="number"
                    min="0"
                    class="form-control"
                    placeholder="請輸入售價"
                    v-model="tempProduct.price"
                  />
                </div>
              </div>
              <hr />

              <div class="mb-3">
                <label for="description" class="form-label">產品描述</label>
                <textarea
                  id="description"
                  class="form-control"
                  placeholder="請輸入產品描述"
                  v-model="tempProduct.description"
                ></textarea>
              </div>
              <div class="mb-3">
                <label for="content" class="form-label">說明內容</label>
                <textarea
                  id="content"
                  class="form-control"
                  placeholder="請輸入說明內容"
                  v-model="tempProduct.content"
                ></textarea>
              </div>
              <div class="mb-3">
                <div class="form-check">
                  <input
                    id="is_enabled"
                    class="form-check-input"
                    type="checkbox"
                    v-model="tempProduct.is_enabled"
                    :true-value="1"
                    :false-value="0"
                  />
                  <label class="form-check-label" for="is_enabled">是否啟用</label>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">
            取消
          </button>
          <button
            v-if="modalType === 'delete'"
            type="button"
            class="btn btn-danger"
            :disabled="isSubmitting"
            @click="delProductData"
          >
            刪除
          </button>
          <button
            v-else
            type="button"
            class="btn btn-primary"
            :disabled="isSubmitting"
            @click="updateProductData"
          >
            確認
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
