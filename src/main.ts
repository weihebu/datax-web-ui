import { createApp } from 'vue'
import 'normalize.css/normalize.css'
import 'element-plus/es/components/base/style/css'
import 'element-plus/es/components/message/style/css'
import 'element-plus/es/components/message-box/style/css'
import 'element-plus/es/components/notification/style/css'
import 'element-plus/es/components/loading/style/css'
import { ElLoadingDirective } from 'element-plus'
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

app.component('SvgIcon', SvgIcon)
app.directive('waves', wavesDirective)
app.directive('loading', ElLoadingDirective)

import './permission'

app.mount('#app')
