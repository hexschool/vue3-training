import { createRouter, createWebHashHistory } from 'vue-router';
import axios from 'axios';
import { API_BASE } from '../api.js';

// 子路由共用 FrontendLayout 的導覽列；component 寫成 () => import()，第一次進到那一頁才載入
const routes = [
  {
    path: '/',
    component: () => import('../layouts/FrontendLayout.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('../views/front/HomeView.vue'),
      },
      {
        path: 'products',
        name: 'products',
        component: () => import('../views/front/ProductsView.vue'),
      },
      {
        path: 'product/:id',
        name: 'product-detail',
        component: () => import('../views/front/ProductDetailView.vue'),
      },
      {
        path: 'cart',
        name: 'cart',
        component: () => import('../views/front/CartView.vue'),
      },
      // 沒有對到上面任何路徑時顯示 404 頁
      {
        path: ':pathMatch(.*)*',
        name: 'not-found',
        component: () => import('../views/front/NotFoundView.vue'),
      },
    ],
  },
  // 登入頁與後台頁不放在 FrontendLayout 底下，畫面上沒有前台的導覽列
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
  },
  // 子路由會繼承 meta，進入 /admin 底下的每一頁都要通過下方 beforeEach 的登入檢查
  {
    path: '/admin',
    component: () => import('../layouts/AdminLayout.vue'),
    redirect: '/admin/products',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'products',
        name: 'admin-products',
        component: () => import('../views/admin/AdminProductsView.vue'),
      },
      {
        path: 'coupons',
        name: 'admin-coupons',
        component: () => import('../views/admin/AdminCouponsView.vue'),
      },
    ],
  },
];

const router = createRouter({
  // hash 模式：# 後面的部分不會送到伺服器，部署到靜態主機時重新整理子頁面也不會 404
  history: createWebHashHistory(),
  routes,
});

// 每次進入需要登入的頁面前，用 cookie 裡的 token 向 API 驗證；回傳 '/login' 會改成前往登入頁
router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return;

  const token = document.cookie
    .split('; ')
    .find((row) => row.startsWith('hexToken='))
    ?.split('=')[1];
  if (!token) return '/login';

  axios.defaults.headers.common.Authorization = token;
  try {
    await axios.post(`${API_BASE}/api/user/check`);
  } catch (error) {
    // token 已失效：清掉 cookie 與 axios headers，避免下次還拿舊 token 驗證
    document.cookie = 'hexToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
    delete axios.defaults.headers.common.Authorization;
    console.error(error.response?.data?.message);
    return '/login';
  }
});

export default router;
