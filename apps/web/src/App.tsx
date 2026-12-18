import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { lazy } from 'react'
import { RouterProvider, createBrowserRouter } from 'react-router'

import { AppLayout } from '@/components/shared/AppLayout'
import { DEFAULT_STALE_TIME_MS } from '@/constants/query-keys.constants'
import { ROUTES } from '@/constants/routes.constants'

// Route-level code splitting (guide §4): each page is its own chunk.
const HomePage = lazy(() => import('@/pages/HomePage'))
const PlayerPage = lazy(() => import('@/pages/PlayerPage'))
const MatchPage = lazy(() => import('@/pages/MatchPage'))
const PlayersPage = lazy(() => import('@/pages/PlayersPage'))
const FormationsPage = lazy(() => import('@/pages/FormationsPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: DEFAULT_STALE_TIME_MS, retry: 1, refetchOnWindowFocus: false },
  },
})

const router = createBrowserRouter(
  [
    {
      element: <AppLayout />,
      children: [
        { path: ROUTES.home, element: <HomePage /> },
        { path: ROUTES.players, element: <PlayersPage /> },
        { path: ROUTES.player, element: <PlayerPage /> },
        { path: ROUTES.match, element: <MatchPage /> },
        { path: ROUTES.formations, element: <FormationsPage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  // Vite injects the GitHub Pages sub-path (e.g. "/toon-dashboard/") as BASE_URL.
  { basename: import.meta.env.BASE_URL },
)

export function App(): React.JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
