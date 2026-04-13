import { PrismaClient } from '@prisma/client';
import { getSkipTake } from '../../shared/utils/pagination';

const prisma = new PrismaClient();

export const GoldenRecordVersionsRepository = {
  async findByRecordId(goldenRecordId: string, page: number, limit: number) {
    const { skip, take } = getSkipTake(page, limit);
    const [versions, total] = await prisma.$transaction([
      prisma.goldenRecordVersion.findMany({
        where: { goldenRecordId },
        skip,
        take,
        orderBy: { version: 'desc' },
      }),
      prisma.goldenRecordVersion.count({ where: { goldenRecordId } }),
    ]);
    return { versions, total };
  },

  async findByVersion(goldenRecordId: string, version: number) {
    return prisma.goldenRecordVersion.findUnique({
      where: { goldenRecordId_version: { goldenRecordId, version } },
    });
  },
};
