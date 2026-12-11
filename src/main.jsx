import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router'
import { AuthProvider } from './lib/AuthContext.jsx'
import App from './App.jsx'
import RootRedirect from './components/RootRedirect.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import PublicOnlyRoute from './components/PublicOnlyRoute.jsx'
import ManagerRoute from './components/ManagerRoute.jsx'
import Review from './pages/Review.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import MyUseCases from './pages/MyUseCases.jsx'
import NewUseCase from './pages/NewUseCase.jsx'
import EditUseCase from './pages/EditUseCase.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<App />}>
            <Route index element={<RootRedirect />} />

            <Route element={<PublicOnlyRoute />}>
              <Route path="login" element={<Login />} />
              <Route path="signup" element={<Signup />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="my-use-cases" element={<MyUseCases />} />
              <Route path="my-use-cases/new" element={<NewUseCase />} />
              <Route path="my-use-cases/:id/edit" element={<EditUseCase />} />

              <Route element={<ManagerRoute />}>
                <Route path="review" element={<Review />} />
                <Route path="dashboard" element={<Dashboard />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)
