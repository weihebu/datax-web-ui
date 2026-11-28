import { createApp } from 'vue'
import 'normalize.css/normalize.css'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import '@/styles/index.scss'

import 'virtual:svg-icons-register'
import App from './App.vue'
import pinia from './store'
import router from './router'
import SvgIcon from '@/components/SvgIcon/index.vue'
import wavesDirective from '@/directive/waves'

const app = createApp(App)

app.use(pinia)
app.use(router)
app.use(ElementPlus, { locale: zhCn })

app.component('SvgIcon', SvgIcon)
app.directive('waves', wavesDirective)

import './permission'

app.mount('#app')
