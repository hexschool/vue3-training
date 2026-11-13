import { createRouter, createWebHashHistory } from 'vue-router';

// 子路由共用 FrontendLayout 的導覽列；component 寫成 () => import()，第一次進到那一頁才載入
const routes = [
  {
    path: '/',
    component: () => import('../layouts/FrontendLayout.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('../views/HomeView.vue'),
      },
      {
        path: 'products',
        name: 'products',
        component: () => import('../views/ProductsView.vue'),
      },
      {
        path: 'product/:id',
        name: 'product-detail',
        component: () => import('../views/ProductDetailView.vue'),
      },
      {
        path: 'cart',
        name: 'cart',
        component: () => import('../views/CartView.vue'),
      },
      // 沒有對到上面任何路徑時顯示 404 頁
      {
        path: ':pathMatch(.*)*',
        name: 'not-found',
        component: () => import('../views/NotFoundView.vue'),
      },
    ],
  },
  // 登入頁與後台頁不放在 FrontendLayout 底下，畫面上沒有前台的導覽列
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
  },
  {
    path: '/admin/products',
    name: 'admin-products',
    component: () => import('../views/AdminProductsView.vue'),
  },
];

const router = createRouter({
  // hash 模式：# 後面的部分不會送到伺服器，部署到靜態主機時重新整理子頁面也不會 404
  history: createWebHashHistory(),
  routes,
});

export default router;
