/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#007AFF",
                secondary: "#5856D6",
                accent: "#FF2D55",
                background: "#F5F5F7",
                surface: "#FFFFFF",
                text: {
                    DEFAULT: "#1D1D1F",
                    muted: "#86868B"
                },
                border: "rgba(0,0,0,0.08)"
            },
            fontFamily: {
                sans: [
                    '-apple-system',
                    'BlinkMacSystemFont',
                    '"SF Pro Display"',
                    'Roboto',
                    'Helvetica',
                    'Arial',
                    'sans-serif'
                ]
            },
            boxShadow: {
                'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
                'float': '0 10px 40px -10px rgba(0, 0, 0, 0.08)'
            }
        },
    },
    plugins: [],
}
