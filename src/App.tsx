import { CssBaseline, ThemeProvider } from '@mui/material'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { BrowserRouter } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { AuthProvider } from '@/context/AuthProvider'
import AppRoutes from '@/routes/AppRoutes'
import { ColorModeContext, useMode } from '@/theme'
import 'react-toastify/dist/ReactToastify.css'

export default function App() {
  const [theme, colorMode] = useMode()

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />

        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <BrowserRouter>
            <AuthProvider>
              <AppRoutes />
            </AuthProvider>
          </BrowserRouter>
        </LocalizationProvider>

        <ToastContainer
          position="top-right"
          autoClose={4000}
          newestOnTop
          theme={theme.palette.mode}
        />
      </ThemeProvider>
    </ColorModeContext.Provider>
  )
}
