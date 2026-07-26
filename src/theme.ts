import { createContext, useMemo, useState } from 'react'
import { createTheme, type Theme, type ThemeOptions } from '@mui/material/styles'

export type ColorMode = 'light' | 'dark'

export interface AccentPair {
  soft: string
  main: string
}

export interface ColorTokens {
  navy: string
  navyHover: string
  accent: string
  text: { primary: string; secondary: string; disabled: string }
  background: { default: string; paper: string; subtle: string }
  border: string
  accents: {
    blue: AccentPair
    indigo: AccentPair
    pink: AccentPair
    red: AccentPair
    green: AccentPair
    yellow: AccentPair
    teal: AccentPair
  }
  chart: string[]
}

export const BRAND = {
  blue: '#0056db',
  blueDark: '#0043ab',
  blueLight: '#4c8dff',
  orange: '#f4581e',
  orangeDark: '#d0450f',
  orangeLight: '#ff7a45',
  ink: '#282828',
} as const

const LIGHT: ColorTokens = {
  navy: BRAND.blue,
  navyHover: BRAND.blueDark,
  accent: BRAND.orange,
  text: { primary: '#1c2333', secondary: '#6b7891', disabled: '#a5aec2' },
  background: { default: '#f5f7fc', paper: '#ffffff', subtle: '#f6f8fd' },
  border: '#e6ebf5',
  accents: {
    blue: { soft: '#e6eefc', main: BRAND.blue },
    indigo: { soft: '#ecebfd', main: '#5b5bd6' },
    pink: { soft: '#feeee8', main: BRAND.orange },
    red: { soft: '#feefef', main: '#e5484d' },
    green: { soft: '#e9faf4', main: '#1fa97c' },
    yellow: { soft: '#fef6e7', main: '#b8770a' },
    teal: { soft: '#e6faf6', main: '#12b3a0' },
  },
  chart: [BRAND.blue, BRAND.orange, '#4c8dff', '#ffa26b', '#0043ab', '#9dc2ff'],
}

const DARK: ColorTokens = {
  navy: BRAND.blueLight,
  navyHover: '#6b9fff',
  accent: BRAND.orangeLight,
  text: { primary: '#e7ecf6', secondary: '#93a0b8', disabled: '#5d6884' },
  background: { default: '#0a1120', paper: '#111b2e', subtle: '#16223a' },
  border: '#23304b',
  accents: {
    blue: { soft: '#152947', main: BRAND.blueLight },
    indigo: { soft: '#1f2148', main: '#8e8ef0' },
    pink: { soft: '#3a2318', main: BRAND.orangeLight },
    red: { soft: '#3a2328', main: '#f4767a' },
    green: { soft: '#16332a', main: '#3ed3a3' },
    yellow: { soft: '#332c16', main: '#e8bb3a' },
    teal: { soft: '#153231', main: '#3ad3c4' },
  },
  chart: [BRAND.blueLight, BRAND.orangeLight, '#9dc2ff', '#ffb492', '#2a6ee0', '#d7e4fb'],
}

export const tokens = (mode: ColorMode): ColorTokens => (mode === 'dark' ? DARK : LIGHT)

export const themeSettings = (mode: ColorMode): ThemeOptions => {
  const colors = tokens(mode)

  return {
    palette: {
      mode,
      primary: { main: colors.navy, dark: colors.navyHover, contrastText: '#ffffff' },
      secondary: { main: colors.accent },
      success: { main: colors.accents.green.main },
      error: { main: colors.accents.red.main },
      warning: { main: colors.accents.yellow.main },
      info: { main: colors.accents.blue.main },
      background: { default: colors.background.default, paper: colors.background.paper },
      text: {
        primary: colors.text.primary,
        secondary: colors.text.secondary,
        disabled: colors.text.disabled,
      },
      divider: colors.border,
    },

    shape: { borderRadius: 12 },

    typography: {
      fontFamily: ['Poppins', 'Inter', 'system-ui', '-apple-system', 'sans-serif'].join(','),
      h1: { fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.01em' },
      h2: { fontSize: '1.25rem', fontWeight: 700 },
      h3: { fontSize: '1.0625rem', fontWeight: 700 },
      h4: { fontSize: '0.9375rem', fontWeight: 600 },
      h5: { fontSize: '0.875rem', fontWeight: 600 },
      h6: { fontSize: '0.8125rem', fontWeight: 600 },
      body1: { fontSize: '0.875rem' },
      body2: { fontSize: '0.8125rem' },
      caption: { fontSize: '0.75rem' },
      button: { textTransform: 'none', fontWeight: 600 },
    },

    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '*::-webkit-scrollbar': { width: 8, height: 8 },
          '*::-webkit-scrollbar-thumb': {
            backgroundColor: colors.border,
            borderRadius: 8,
          },
        },
      },

      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },

      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            borderRadius: 16,
            border: `1px solid ${colors.border}`,
            backgroundColor: colors.background.paper,
          },
        },
      },

      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 10, paddingInline: 18, paddingBlock: 9 },
          contained: ({ theme }) => ({
            '&.MuiButton-colorPrimary': {
              backgroundColor: colors.navy,
              '&:hover': { backgroundColor: colors.navyHover },
            },
            color: theme.palette.primary.contrastText,
          }),
        },
      },

      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            backgroundColor: colors.background.subtle,
            '& fieldset': { borderColor: colors.border },
            '&:hover fieldset': { borderColor: colors.text.disabled },
          },
          input: { '&::placeholder': { color: colors.text.secondary, opacity: 1 } },
        },
      },

      MuiTextField: { defaultProps: { size: 'small', fullWidth: true } },

      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: `1px solid ${colors.border}`,
            fontSize: '0.8125rem',
            paddingBlock: 14,
          },
          head: {
            backgroundColor: colors.background.subtle,
            color: colors.text.secondary,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            borderBottom: `1px solid ${colors.border}`,
          },
        },
      },

      MuiChip: {
        defaultProps: { size: 'small' },
        styleOverrides: {
          root: { fontWeight: 600, borderRadius: 8, height: 26 },
        },
      },

      MuiTooltip: {
        styleOverrides: {
          tooltip: { backgroundColor: colors.text.primary, fontSize: '0.75rem' },
        },
      },
    },
  }
}

export interface ColorModeContextValue {
  mode: ColorMode
  toggleColorMode: () => void
}

export const ColorModeContext = createContext<ColorModeContextValue>({
  mode: 'light',
  toggleColorMode: () => {},
})

const COLOR_MODE_KEY = 'logistics.colorMode'

export const useMode = (): [Theme, ColorModeContextValue] => {
  const [mode, setMode] = useState<ColorMode>(() => {
    const stored = localStorage.getItem(COLOR_MODE_KEY)
    return stored === 'dark' || stored === 'light' ? stored : 'light'
  })

  const colorMode = useMemo<ColorModeContextValue>(
    () => ({
      mode,
      toggleColorMode: () =>
        setMode((prev) => {
          const next = prev === 'light' ? 'dark' : 'light'
          localStorage.setItem(COLOR_MODE_KEY, next)
          return next
        }),
    }),
    [mode],
  )

  const theme = useMemo(() => createTheme(themeSettings(mode)), [mode])
  return [theme, colorMode]
}
