<script setup>
const props = defineProps({
  pagination: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['changePage']);

// 換頁：停用的「«」「»」仍可用鍵盤觸發，所以要另外檢查頁碼範圍
const changePage = (page) => {
  if (page < 1 || page > props.pagination.total_pages) return;
  emit('changePage', page);
};
</script>

<template>
  <nav aria-label="產品列表分頁">
    <ul class="pagination">
      <li class="page-item" :class="{ disabled: !pagination.has_pre }">
        <a
          class="page-link"
          href="#"
          aria-label="Previous"
          @click.prevent="changePage(pagination.current_page - 1)"
        >
          <span aria-hidden="true">&laquo;</span>
        </a>
      </li>
      <li
        v-for="page in pagination.total_pages"
        :key="page"
        class="page-item"
        :class="{ active: page === pagination.current_page }"
      >
        <span v-if="page === pagination.current_page" class="page-link" aria-current="page">
          {{ page }}
        </span>
        <a v-else class="page-link" href="#" @click.prevent="changePage(page)">{{ page }}</a>
      </li>
      <li class="page-item" :class="{ disabled: !pagination.has_next }">
        <a
          class="page-link"
          href="#"
          aria-label="Next"
          @click.prevent="changePage(pagination.current_page + 1)"
        >
          <span aria-hidden="true">&raquo;</span>
        </a>
      </li>
    </ul>
  </nav>
</template>
