import {
    defineConfig,
    presetUno,
    presetAttributify,
    presetIcons,
    presetTypography,
    transformerDirectives,
    transformerVariantGroup,
} from 'unocss'

export default defineConfig({
    shortcuts: {
        'flex-center': 'flex items-center justify-center',
        'flex-col-center': 'flex flex-col items-center justify-center',
    },
    theme: {
        colors: {
            christmas: {
                red: '#c41e3a',
                green: '#228b22',
                gold: '#ffd700',
                snow: '#fffafa',
                pine: '#01796f',
                holly: '#009b00',
            }
        }
    },
    presets: [
        presetUno(),
        presetAttributify(),
        presetIcons({
            scale: 1.2,
            cdn: 'https://esm.sh/'
        }),
        presetTypography(),
    ],
    transformers: [
        transformerDirectives(),
        transformerVariantGroup(),
    ],
})
