import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Colores de marca Viennify
        primary: '#00ffb3',      // Verde-cian vibrante
        secondary: '#7f00b2',     // Púrpura lujo
        accent: {
          yellow: '#ffff00',      // Amarillo vibrante
          blue: '#2196f3',        // Azul información
        },
        success: '#00C896',      // Verde éxito
        error: '#FF4757',        // Rojo error
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config

