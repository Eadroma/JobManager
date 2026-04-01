import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ToastProvider } from './providers/ToastProvider'
import { ScrapeProgressProvider } from './providers/ScrapeProgressProvider'
import { ThemeProvider } from './providers/ThemeProvider'
import { RouterProvider } from './providers/RouterProvider'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 }
  }
})

export function App(): JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <ScrapeProgressProvider>
            <RouterProvider />
          </ScrapeProgressProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
