import './assets/main.css'

import {createApp} from 'vue'
import {createPinia} from 'pinia'

// vuetify
import 'vuetify/styles'
import {createVuetify} from 'vuetify'
import {pt} from 'vuetify/locale'
import {aliases, mdi} from 'vuetify/iconsets/mdi'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import App from './App.vue'
import router from './router'
import 'animate.css'

const vuetify = createVuetify({
    components: {
        ...components,
    },
    directives,
    locale: {
        locale: 'pt-BR',
        messages: {'pt-BR': pt},
    },
    icons: {
        defaultSet: 'mdi',
        aliases,
        sets: {
            mdi,
        },
    },
})

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(vuetify)

app.mount('#app')
