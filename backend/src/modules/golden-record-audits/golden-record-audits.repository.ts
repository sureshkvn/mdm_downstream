import { PrismaClient, Prisma } from '@prisma/client';
import { getSkipTake } from '../../shared/utils/pagination';
import { QueryAuditDto } from './dto/query-audit.dto';

const prisma = new PrismaClient();

export const GoldenRecordAuditsRepository = {
  async findByRecordId(goldenRecordId: string, query: QueryAuditDto) {
    const { page, limit, fieldPath, changeType, version, fromDate, toDate } = query;
    const { skip, take } = getSkipTake(page, limit);

    const where: Prisma.GoldenRecordAuditWhereInput = {
      goldenRecordId,
      ...(fieldPath && { fieldPath: { contains: fieldPath, mode: 'insensitive' } }),
      ...(changeType && { changeType }),
      ...(version !== undefined && { version }),
      ...((fromDate || toDate) && {
        createdAt: {
          ...(fromDate && { gte: new Date(fromDate) }),
          ...(toDate && { lte: new Date(toDate) }),
        },
      }),
    };

    const [audits, total] = await prisma.$transaction([
      prisma.goldenRecordAudit.findMany({
        where,
        skip,
        take,
        orderBy: [{ version: 'desc' }, { fieldPath: 'asc' }],
      }),
      prisma.goldenRecordAudit.count({ where }),
    ]);

    return { audits, total };
  },

  async findByVersion(goldenRecordId: string, version: number) {
    return prisma.goldenRecordAudit.findMany({
      where: { goldenRecordId, version },
      orderBy: { fieldPath: 'asc' },
    });
  },
};
