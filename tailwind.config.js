/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                dj: {
                    dark: '#0f0f13',
                    panel: '#1a1a20',
                    accent: '#00f0ff',
                    secondary: '#7000ff',
                    danger: '#ff003c',
                    success: '#00ff9f',
                    warning: '#fcee0a',
                    surface: '#2C2C2E',
                },
                // Legacy aliases to keep existing App.tsx functional during refactor
                'background-dark': '#0f0f13',
                'surface-dark': '#1a1a20',
                'surface-light': '#2C2C2E',
                'primary': '#fcee0a',
                'neon-blue': '#00f0ff',
            },
            fontFamily: {
                orbitron: ['Orbitron', 'sans-serif'],
                inter: ['Inter', 'sans-serif'],
                display: ['Orbitron', 'sans-serif'], // Alias display to Orbitron
            },
            backgroundImage: {
                'waveform-a': 'linear-gradient(180deg, rgba(255, 238, 10, 0.1) 0%, rgba(255, 238, 10, 0.8) 50%, rgba(255, 238, 10, 0.1) 100%)',
                'waveform-b': 'linear-gradient(180deg, rgba(0,240,255,0.1) 0%, rgba(0,240,255,0.8) 50%, rgba(0,240,255,0.1) 100%)',
            }
        },
    },
    plugins: [],
}
