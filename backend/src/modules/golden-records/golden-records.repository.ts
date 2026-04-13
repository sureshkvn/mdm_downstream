import { PrismaClient, Prisma } from '@prisma/client';
import { QueryGoldenRecordDto } from './dto/query-golden-record.dto';
import { getSkipTake } from '../../shared/utils/pagination';

const prisma = new PrismaClient();

export const GoldenRecordsRepository = {
  async findMany(query: QueryGoldenRecordDto) {
    const { page, limit, search, recordStatus, dealerGroupName, sourceDealerGroupId } = query;
    const { skip, take } = getSkipTake(page, limit);

    const where: Prisma.GoldenRecordWhereInput = {
      ...(recordStatus && { recordStatus }),
      ...(dealerGroupName && {
        dealerGroupName: { contains: dealerGroupName, mode: 'insensitive' },
      }),
      ...(sourceDealerGroupId && { sourceDealerGroupId }),
      ...(search && {
        OR: [
          { dealershipLegalName: { contains: search, mode: 'insensitive' } },
          { dealerGroupName: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [records, total] = await prisma.$transaction([
      prisma.goldenRecord.findMany({
        where,
        skip,
        take,
        orderBy: { dealershipLegalName: 'asc' },
        select: {
          id: true,
          sourceDealershipId: true,
          sourceDealerGroupId: true,
          dealerGroupName: true,
          dealershipLegalName: true,
          currentVersion: true,
          recordStatus: true,
          firstSeenAt: true,
          lastProcessedAt: true,
          lastChangedAt: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.goldenRecord.count({ where }),
    ]);

    return { records, total };
  },

  async findById(id: string) {
    return prisma.goldenRecord.findUnique({
      where: { id },
    });
  },

  async findBySourceDealershipId(sourceDealershipId: string) {
    return prisma.goldenRecord.findUnique({
      where: { sourceDealershipId },
    });
  },

  async getStats() {
    const [total, active, changed] = await prisma.$transaction([
      prisma.goldenRecord.count(),
      prisma.goldenRecord.count({ where: { recordStatus: 'ACTIVE' } }),
      prisma.goldenRecord.count({
        where: {
          lastChangedAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // last 24h
          },
        },
      }),
    ]);
    return { total, active, changedLast24h: changed };
  },
};
