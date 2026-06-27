import prisma from '../services/prisma.js'

export async function getDashboard(req, res) {
  try {
    const userId = req.user.id

    const [campaignCount, listCount, contactCount, campaigns] = await Promise.all([
      prisma.campaign.count({ where: { userId } }),
      prisma.contactList.count({ where: { userId } }),
      prisma.contact.count({
        where: { list: { userId } },
      }),
      prisma.campaign.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        select: {
          id: true,
          name: true,
          status: true,
          updatedAt: true,
        },
      }),
    ])

    const statusCounts = await prisma.campaign.groupBy({
      by: ['status'],
      where: { userId },
      _count: { status: true },
    })

    return res.json({
      stats: {
        campaigns: campaignCount,
        contactLists: listCount,
        contacts: contactCount,
        byStatus: statusCounts.reduce((acc, item) => {
          acc[item.status] = item._count.status
          return acc
        }, {}),
      },
      recentCampaigns: campaigns,
    })
  } catch (error) {
    console.error('Dashboard error:', error)
    return res.status(500).json({ message: 'Failed to load dashboard' })
  }
}
