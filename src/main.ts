import { createApp } from 'vue';
import App from './App.vue'
import { router } from './router.ts';
import { createPinia } from 'pinia';
import "@css/pc.less";
const app=createApp(App);
import module from "./module.ts";
module(app);
app.use(router).use(createPinia()).mount('#app');
