import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../hooks/useAuth'
import { apiJson } from '../services/api'

interface DashboardData {
  stats: {
    campaigns: number
    contactLists: number
    contacts: number
    byStatus: Record<string, number>
  }
  recentCampaigns: Array<{
    id: string
    name: string
    status: string
    updatedAt: string
  }>
}

export default function Dashboard() {
  const { user } = useAuth()

  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => apiJson<DashboardData>('/api/dashboard'),
  })

  return (
    <div>
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      <p className="mt-2 text-gray-500 dark:text-gray-400">
        Welcome back{user?.name ? `, ${user.name}` : ''}. Here is your campaign overview.
      </p>

      {isLoading && (
        <p className="mt-8 text-gray-500 dark:text-gray-400">Loading dashboard...</p>
      )}

      {error && (
        <p className="mt-8 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error instanceof Error ? error.message : 'Failed to load dashboard' }
        </p>
      )}

      {data && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Campaigns" value={data.stats.campaigns} />
            <StatCard label="Contact lists" value={data.stats.contactLists} />
            <StatCard label="Contacts" value={data.stats.contacts} />
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-950">
            <h2 className="text-lg font-medium">Recent campaigns</h2>
            {data.recentCampaigns.length === 0 ? (
              <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                No campaigns yet. Create your first campaign to get started.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-gray-200 dark:divide-gray-800">
                {data.recentCampaigns.map((campaign) => (
                  <li key={campaign.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium">{campaign.name}</p>
                      <p className="text-sm capitalize text-gray-500 dark:text-gray-400">
                        {campaign.status}
                      </p>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(campaign.updatedAt).toLocaleDateString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-950">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
    </div>
  )
}
