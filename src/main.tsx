import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { env } from '@/utils/env'
import './index.css'

async function bootstrap() {
  if (env.enableMocks) {
    const { startMockServer } = await import('@/mocks/browser')
    await startMockServer()
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void bootstrap()
