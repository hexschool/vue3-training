<script setup>
import { ref, computed, useTemplateRef, onMounted, onBeforeUnmount } from 'vue';
import { Modal } from 'bootstrap';

defineProps({
  product: {
    type: Object,
    default: () => ({}),
  },
  isLoading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['add-to-cart']);

const qty = ref(1);

// 清空、0、小數時停用「加入購物車」：min="1" 擋不住直接輸入的值
const isValidQty = computed(() => Number.isInteger(qty.value) && qty.value >= 1);

const modalRef = useTemplateRef('modalRef');
let modal = null;

// 開啟時數量回到 1，否則會沿用上一個產品輸入的數量
const openModal = () => {
  qty.value = 1;
  modal.show();
};

const hideModal = () => {
  modal.hide();
};

onMounted(() => {
  modal = new Modal(modalRef.value, {
    keyboard: false,
    backdrop: 'static',
  });
});

// Modal 開著時換頁（例如按上一頁），遮罩會留在下一頁、整頁點不到，所以元件移除前先關閉
onBeforeUnmount(() => {
  modal.hide();
});

defineExpose({ openModal, hideModal });
</script>

<template>
  <div
    id="productModal"
    ref="modalRef"
    class="modal fade"
    tabindex="-1"
    role="dialog"
    aria-labelledby="exampleModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-xl" role="document">
      <div class="modal-content border-0">
        <div class="modal-header bg-dark text-white">
          <h5 id="exampleModalLabel" class="modal-title">
            <span>{{ product.title }}</span>
          </h5>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
          ></button>
        </div>
        <div class="modal-body">
          <div class="row">
            <div class="col-sm-6">
              <img class="img-fluid" :src="product.imageUrl" alt="" />
            </div>
            <div class="col-sm-6">
              <span class="badge bg-primary rounded-pill">{{ product.category }}</span>
              <p>商品描述：{{ product.description }}</p>
              <p>商品內容：{{ product.content }}</p>
              <div v-if="!product.price" class="h5">{{ product.origin_price }} 元</div>
              <del v-if="product.price" class="h6">原價 {{ product.origin_price }} 元</del>
              <div v-if="product.price" class="h5">現在只要 {{ product.price }} 元</div>
              <div>
                <div class="input-group">
                  <input
                    v-model.number="qty"
                    type="number"
                    class="form-control"
                    min="1"
                    :disabled="isLoading"
                  />
                  <button
                    type="button"
                    class="btn btn-primary"
                    :disabled="isLoading || !isValidQty"
                    @click="emit('add-to-cart', product.id, qty)"
                  >
                    加入購物車
                  </button>
                </div>
              </div>
            </div>
            <!-- col-sm-6 end -->
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
