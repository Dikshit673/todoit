import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';

import DevTools from './devtools';
import { AuthProvider } from './features/auth/contexts/AuthProvider';
import { ThemeProvider } from './features/theme';
import { queryClient } from './lib/query-client';
import { router } from './router';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </ThemeProvider>
      <DevTools />
    </QueryClientProvider>
  );
}

export default App;
