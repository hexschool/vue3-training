import 'bootstrap/dist/css/bootstrap.min.css';
import 'vue-loading-overlay/dist/css/index.css';
import './assets/style.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { Form, Field, ErrorMessage, defineRule, configure } from 'vee-validate';
import { required, email, min } from '@vee-validate/rules';
import { localize, setLocale } from '@vee-validate/i18n';
import zhTW from '@vee-validate/i18n/dist/locale/zh_TW.json';
// Vite 8 專案有 "type": "module" 時，default import 拿到的是整個模組，畫面不會出現 loading，要取具名的 Component
import { Component as Loading } from 'vue-loading-overlay';
import App from './App.vue';
import router from './router';

// 只註冊用到的規則，需要其他規則時再從 @vee-validate/rules 匯入、註冊
defineRule('required', required);
defineRule('email', email);
defineRule('min', min);

configure({
  generateMessage: localize({ zh_TW: zhTW }),
  validateOnInput: true,
});
setLocale('zh_TW');

const app = createApp(App);

app.use(createPinia());
app.use(router);
app.component('VForm', Form);
app.component('VField', Field);
app.component('ErrorMessage', ErrorMessage);
app.component('VueLoading', Loading);

app.mount('#app');
