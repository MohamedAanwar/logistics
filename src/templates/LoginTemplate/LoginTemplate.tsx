import {
  Alert,
  Box,
  Button,
  Card,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  Typography,
} from '@mui/material'
import Grid from '@mui/material/Grid'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import { Form, Formik } from 'formik'
import { useState } from 'react'
import * as Yup from 'yup'
import Logo from '@/components/atoms/Logo/Logo'
import { BRAND } from '@/theme'
import FormTextField from '@/components/atoms/FormTextField/FormTextField'

const validationSchema = Yup.object({
  email: Yup.string().trim().required('Email is required.').email('Enter a valid email address.'),
  password: Yup.string().required('Password is required.').min(6, 'At least 6 characters.'),
})

export interface LoginFormValues {
  email: string
  password: string
}

export interface LoginTemplateProps {
  onSubmit: (values: LoginFormValues) => void
  loading: boolean
  demoCredentials: LoginFormValues
}

const HIGHLIGHTS = [
  'Track every trip from booking to delivery',
  'Live price quotes before a trip is created',
  'One view of clients, fleet and drivers',
]

const LoginTemplate = ({ onSubmit, loading, demoCredentials }: LoginTemplateProps) => {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <Grid container sx={{ minHeight: '100dvh' }}>
      <Grid
        size={{ xs: 12, md: 6 }}
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 6,
          color: '#fff',
          background: `linear-gradient(150deg, ${BRAND.blueLight} 0%, ${BRAND.blue} 45%, ${BRAND.blueDark} 100%)`,
          position: 'relative',
          overflow: 'hidden',
          '&::after': {
            content: '""',
            position: 'absolute',
            width: 520,
            height: 520,
            right: -160,
            bottom: -180,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${BRAND.orange}55 0%, transparent 70%)`,
          },
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Logo inverse height={42} />
        </Box>

        <Box sx={{ maxWidth: 460, position: 'relative', zIndex: 1 }}>
          <Typography variant="h1" sx={{ fontSize: '2.25rem', mb: 2, color: '#fff' }}>
            Every shipment, under control.
          </Typography>
          <Typography sx={{ opacity: 0.75, mb: 4 }}>
            Plan trips, price them instantly and keep your fleet moving — from one dashboard.
          </Typography>

          <Stack spacing={1.5}>
            {HIGHLIGHTS.map((item) => (
              <Stack key={item} direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                <CheckCircleOutlinedIcon sx={{ fontSize: 20, opacity: 0.9 }} />
                <Typography variant="body1" sx={{ opacity: 0.85 }}>
                  {item}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Typography variant="caption" sx={{ opacity: 0.6, position: 'relative', zIndex: 1 }}>
          © {new Date().getFullYear()} Salford Logistic
        </Typography>
      </Grid>

      {}
      <Grid
        size={{ xs: 12, md: 6 }}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 2.5, sm: 6 },
          backgroundColor: 'background.default',
        }}
      >
        <Card sx={{ width: '100%', maxWidth: 440, p: { xs: 3, sm: 4.5 } }}>
          <Box sx={{ display: { md: 'none' }, mb: 3 }}>
            <Logo />
          </Box>

          <Typography variant="h1" gutterBottom>
            Welcome back
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Sign in to continue to your dashboard.
          </Typography>

          <Formik<LoginFormValues>
            initialValues={demoCredentials}
            validationSchema={validationSchema}
            onSubmit={onSubmit}
          >
            <Form noValidate>
              <Stack spacing={2.5}>
                <FormTextField
                  name="email"
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  autoFocus
                />

                <FormTextField
                  name="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword((visible) => !visible)}
                            edge="end"
                            size="small"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                          >
                            {showPassword ? (
                              <VisibilityOff fontSize="small" />
                            ) : (
                              <Visibility fontSize="small" />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  loading={loading}
                  sx={{ py: 1.4 }}
                >
                  Sign in
                </Button>
              </Stack>
            </Form>
          </Formik>

          <Divider sx={{ my: 3 }}>
            <Typography variant="caption" color="text.secondary">
              Demo access
            </Typography>
          </Divider>

          <Alert severity="info" icon={false} sx={{ borderRadius: 2 }}>
            <Typography variant="body2">
              <strong>{demoCredentials.email}</strong>
              <br />
              Password: <strong>{demoCredentials.password}</strong>
            </Typography>
          </Alert>
        </Card>
      </Grid>
    </Grid>
  )
}

export default LoginTemplate
