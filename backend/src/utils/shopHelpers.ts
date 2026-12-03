// Mạnh-code
import type { Request } from 'express';

export const query = (req: Request) => req.query as Record<string, string | undefined>;
export const param = (req: Request, name: string) => String(req.params[name]);

export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const paging = (req: Request, defLimit: number, maxLimit = 60) => {
  const q = query(req);
  return {
    page: Math.max(parseInt(q.page ?? '') || 1, 1),
    limit: Math.min(Math.max(parseInt(q.limit ?? '') || defLimit, 1), maxLimit),
  };
};

export const pagedResult = <T>(items: T[], total: number, page: number, limit: number) => ({
  items,
  total,
  page,
  pages: Math.max(Math.ceil(total / limit), 1),
});
