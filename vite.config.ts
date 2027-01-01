import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the site from a folder with the name of the repository
export default defineConfig(({ command }) => ({ base: command === 'build' ? '/Thadzy-Portfolio/' : '/', plugins: [react()] }))
