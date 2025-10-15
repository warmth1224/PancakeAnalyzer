import type { Config } from 'tailwindcss'

const config: Config = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#fef3f2',
                    100: '#fee4e2',
                    200: '#fecdca',
                    300: '#fda4a5',
                    400: '#fb7185',
                    500: '#f43f5e',
                    600: '#e11d48',
                    700: '#be123c',
                    800: '#9f1239',
                    900: '#881337',
                },
                pancake: {
                    50: '#fef7ee',
                    100: '#fdecd3',
                    200: '#fad6a5',
                    300: '#f7b96d',
                    400: '#f39133',
                    500: '#f0730c',
                    600: '#e15902',
                    700: '#ba4106',
                    800: '#94330c',
                    900: '#772c0d',
                },
            },
        },
    },
    plugins: [],
}
export default config