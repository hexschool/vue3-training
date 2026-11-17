<script setup>
import { ref, computed, useTemplateRef, onMounted, onBeforeUnmount } from 'vue';
import axios from 'axios';
import { Modal } from 'bootstrap';
import { API_BASE, API_PATH } from '../api.js';
import { useToastStore } from '../stores/toast.js';

const emit = defineEmits(['update']);

const toastStore = useToastStore();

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

// 送出請求（含上傳圖片）期間為 true，「確認」「刪除」按鈕與檔案欄位停用，避免重複送出；
// 關閉按鈕也停用，否則上傳到一半關掉 Modal、再打開別的產品，回傳的網址會寫進那個產品
const isSubmitting = ref(false);

const productModalRef = useTemplateRef('productModalRef');
let productModal = null;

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

// 新增用 POST、編輯用 PUT（網址帶上產品 id），成功後關閉 Modal 並通知父層重新取得產品列表
const updateProductData = async () => {
  const product = {
    ...tempProduct.value,
    imagesUrl: tempProduct.value.imagesUrl.filter((url) => url !== ''),
  };
  isSubmitting.value = true;
  try {
    let response;
    if (modalType.value === 'edit') {
      response = await axios.put(
        `${API_BASE}/api/${API_PATH}/admin/product/${tempProduct.value.id}`,
        {
          data: product,
        },
      );
    } else {
      response = await axios.post(`${API_BASE}/api/${API_PATH}/admin/product`, {
        data: product,
      });
    }
    productModal.hide();
    toastStore.pushMessage('success', response.data.message);
    emit('update');
  } catch (error) {
    toastStore.pushMessage('danger', `${modalTitle.value}失敗：${error.response?.data?.message}`);
  } finally {
    isSubmitting.value = false;
  }
};

// 刪除產品，成功後關閉 Modal 並通知父層重新取得產品列表
const delProductData = async () => {
  isSubmitting.value = true;
  try {
    const response = await axios.delete(
      `${API_BASE}/api/${API_PATH}/admin/product/${tempProduct.value.id}`,
    );
    productModal.hide();
    toastStore.pushMessage('success', response.data.message);
    emit('update');
  } catch (error) {
    toastStore.pushMessage('danger', `${modalTitle.value}失敗：${error.response?.data?.message}`);
  } finally {
    isSubmitting.value = false;
  }
};

// 上傳圖片：選好檔案就送出，成功後把回傳的網址填進主圖網址
const handleFileChange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('file-to-upload', file);
  isSubmitting.value = true;
  try {
    const response = await axios.post(`${API_BASE}/api/${API_PATH}/admin/upload`, formData);
    tempProduct.value.imageUrl = response.data.imageUrl;
  } catch (error) {
    toastStore.pushMessage('danger', `上傳圖片失敗：${error.response?.data?.message}`);
  } finally {
    isSubmitting.value = false;
    // 清空檔案欄位，否則下一次開啟 Modal 時還會顯示這次選的檔名
    event.target.value = '';
  }
};

onMounted(() => {
  productModal = new Modal(productModalRef.value, {
    keyboard: false,
    backdrop: 'static',
  });
});

// Modal 開著時換頁（例如按上一頁），遮罩會留在下一頁、整頁點不到，所以元件移除前先關閉
onBeforeUnmount(() => {
  productModal.hide();
});

defineExpose({ openModal });
</script>

<template>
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
            :disabled="isSubmitting"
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
                  <label for="fileInput" class="form-label">圖片上傳</label>
                  <input
                    id="fileInput"
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    class="form-control"
                    :disabled="isSubmitting"
                    @change="handleFileChange"
                  />
                </div>
                <p class="my-2">or</p>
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
