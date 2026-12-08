import { RouterProvider } from 'react-router';
import { router } from './routes';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { CartProvider } from './context/CartContext';
import RestablecerPassword from './pages/RestablecerPassword';
import AccessibilityMenu from './components/AccessibilityMenu';

export default function App() {
  const recoveryParams = new URLSearchParams(window.location.hash.slice(1));
  const queryParams = new URLSearchParams(window.location.search);
  const isPasswordRecovery =
    recoveryParams.get('type') === 'recovery' ||
    Boolean(queryParams.get('code')) ||
    recoveryParams.has('access_token');

  return (
    <AuthProvider>
      <StoreProvider>
        <CartProvider>
          <>
            {isPasswordRecovery ? (
              <RestablecerPassword accessToken={recoveryParams.get('access_token')} />
            ) : (
              <RouterProvider router={router} />
            )}
            <AccessibilityMenu />
          </>
        </CartProvider>
      </StoreProvider>
    </AuthProvider>
  );
}
