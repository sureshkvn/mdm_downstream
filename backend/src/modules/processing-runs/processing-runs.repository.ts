import { PrismaClient, Prisma } from '@prisma/client';
import { getSkipTake } from '../../shared/utils/pagination';
import { QueryProcessingRunDto } from './dto/query-processing-run.dto';

const prisma = new PrismaClient();

export const ProcessingRunsRepository = {
  async findMany(query: QueryProcessingRunDto) {
    const { page, limit, status, triggeredBy, fromDate, toDate } = query;
    const { skip, take } = getSkipTake(page, limit);

    const where: Prisma.ProcessingRunWhereInput = {
      ...(status && { status }),
      ...(triggeredBy && { triggeredBy: { contains: triggeredBy, mode: 'insensitive' } }),
      ...((fromDate || toDate) && {
        startedAt: {
          ...(fromDate && { gte: new Date(fromDate) }),
          ...(toDate && { lte: new Date(toDate) }),
        },
      }),
    };

    const [runs, total] = await prisma.$transaction([
      prisma.processingRun.findMany({
        where,
        skip,
        take,
        orderBy: { startedAt: 'desc' },
      }),
      prisma.processingRun.count({ where }),
    ]);

    return { runs, total };
  },

  async findById(id: string) {
    return prisma.processingRun.findUnique({ where: { id } });
  },

  async getLatest() {
    return prisma.processingRun.findFirst({ orderBy: { startedAt: 'desc' } });
  },

  // Records that were created or updated during this run
  async getAffectedRecords(runId: string, page: number, limit: number) {
    const { skip, take } = getSkipTake(page, limit);
    const [audits, total] = await prisma.$transaction([
      prisma.goldenRecordAudit.findMany({
        where: { processingRunId: runId },
        skip,
        take,
        orderBy: { createdAt: 'asc' },
        distinct: ['goldenRecordId'],
        select: {
          goldenRecordId: true,
          version: true,
          createdAt: true,
          goldenRecord: {
            select: {
              dealershipLegalName: true,
              dealerGroupName: true,
              sourceDealershipId: true,
            },
          },
        },
      }),
      prisma.goldenRecordAudit.count({
        where: { processingRunId: runId },
      }),
    ]);
    return { audits, total };
  },
};
