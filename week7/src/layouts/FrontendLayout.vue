<template>
  <nav class="navbar navbar-expand bg-body-tertiary">
    <div class="container">
      <!-- 首頁連結在其他子頁面也會被判定成 active，所以用 exact-active-class -->
      <ul class="navbar-nav">
        <li class="nav-item">
          <RouterLink class="nav-link" exact-active-class="active" to="/">首頁</RouterLink>
        </li>
        <li class="nav-item">
          <RouterLink class="nav-link" exact-active-class="active" to="/products">
            產品列表
          </RouterLink>
        </li>
        <li class="nav-item">
          <RouterLink class="nav-link" exact-active-class="active" to="/cart">購物車</RouterLink>
        </li>
        <li class="nav-item">
          <RouterLink class="nav-link" to="/login">登入</RouterLink>
        </li>
      </ul>
    </div>
  </nav>
  <main class="container py-4">
    <RouterView />
  </main>
</template>
