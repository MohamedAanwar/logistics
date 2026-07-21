import { Route, Routes } from 'react-router-dom'
import Layout from '@/Layout/Layout'
import ProtectedRoute from './ProtectedRoute'
import RedirectIfAuthenticated from './RedirectIfAuthenticated'
import LoginPage from '@/pages/LoginPage/LoginPage'
import DashboardPage from '@/pages/DashboardPage/DashboardPage'
import ClientsPage from '@/pages/ClientsPage/ClientsPage'
import VehiclesPage from '@/pages/VehiclesPage/VehiclesPage'
import DriversPage from '@/pages/DriversPage/DriversPage'
import ShipmentTypesPage from '@/pages/ShipmentTypesPage/ShipmentTypesPage'
import TripsPage from '@/pages/TripsPage/TripsPage'
import TripDetailsPage from '@/pages/TripDetailsPage/TripDetailsPage'
import TripFormPage from '@/pages/TripFormPage/TripFormPage'
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage'

const AppRoutes = () => (
  <Routes>
    <Route
      path="/login"
      element={
        <RedirectIfAuthenticated>
          <LoginPage />
        </RedirectIfAuthenticated>
      }
    />

    <Route
      element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }
    >
      <Route path="/" element={<DashboardPage />} />
      <Route path="/clients" element={<ClientsPage />} />
      <Route path="/vehicles" element={<VehiclesPage />} />
      <Route path="/drivers" element={<DriversPage />} />
      <Route path="/shipment-types" element={<ShipmentTypesPage />} />

      <Route path="/trips" element={<TripsPage />} />
      <Route path="/trips/new" element={<TripFormPage />} />
      <Route path="/trips/:id" element={<TripDetailsPage />} />
      <Route path="/trips/:id/edit" element={<TripFormPage />} />
    </Route>

    <Route path="*" element={<NotFoundPage />} />
  </Routes>
)

export default AppRoutes
