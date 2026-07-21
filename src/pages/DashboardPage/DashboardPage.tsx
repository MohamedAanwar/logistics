import useFetch from '@/hooks/useFetch'
import { dashboardSummaryURL } from '@/hooks/URL'
import DashboardTemplate from '@/templates/DashboardTemplate/DashboardTemplate'
import type { DashboardSummary } from '@/types/models'

const DashboardPage = () => {
  const { data, loading, error, refetch } = useFetch<{ data: DashboardSummary }>(
    dashboardSummaryURL,
  )

  return (
    <DashboardTemplate
      summary={data?.data ?? null}
      loading={loading}
      error={error}
      onRetry={refetch}
    />
  )
}

export default DashboardPage
