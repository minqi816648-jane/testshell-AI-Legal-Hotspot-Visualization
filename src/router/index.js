import { createRouter, createWebHistory } from 'vue-router';
import HelloWorld from '../components/HelloWorld.vue'; 
import user_home from '../components/user_home.vue';
import admin_home from '../components/admin_home.vue';
import HotInformation from '../components/HotInformation.vue';
import LiteratureAnalysis from '@/components/LiteratureAnalysis.vue';


const routes = [
  {
    path: '/',
    name: 'HelloWorld',
    component: HelloWorld
  },
  {
    path: '/user_home',
    name: 'user_home',
    component: user_home
  },
  {
    path: '/admin_home',
    name: 'admin_home',
    component: admin_home
  },
  {
    path: '/hot_information',
    name: 'HotInformation',
    component: HotInformation
  },
  {
    path: '/literature_analysis',
    name: 'LiteratureAnalysis',
    component: LiteratureAnalysis
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;   