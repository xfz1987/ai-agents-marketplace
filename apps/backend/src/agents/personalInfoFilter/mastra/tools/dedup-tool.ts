import { createTool } from '@mastra/core';
import { z } from 'zod';

// 信息去重工具
export const dedupTool = createTool({
  id: 'dedup-tool',
  description: '对信息列表进行去重，移除重复或高度相似的内容',
  inputSchema: z.object({
    items: z.array(
      z.object({
        id: z.string(),
        source: z.string(),
        title: z.string(),
        content: z.string(),
        sender: z.string().optional(),
        timestamp: z.string().optional(),
        link: z.string().optional(),
      })
    ),
  }),
  outputSchema: z.object({
    uniqueItems: z.array(
      z.object({
        id: z.string(),
        source: z.string(),
        title: z.string(),
        content: z.string(),
        sender: z.string().optional(),
        timestamp: z.string().optional(),
        link: z.string().optional(),
      })
    ),
    duplicatesRemoved: z.number(),
    duplicateGroups: z.array(
      z.object({
        kept: z.string(),
        removed: z.array(z.string()),
      })
    ),
  }),
  execute: async ({ context }) => {
    const { items } = context;

    // 简单的去重逻辑：基于标题相似度和内容哈希
    const seen = new Map<string, (typeof items)[0]>();
    const duplicateGroups: { kept: string; removed: string[] }[] = [];

    for (const item of items) {
      // 生成内容指纹
      const normalizedTitle = item.title.toLowerCase().trim();
      const contentStart = item.content.substring(0, 100).toLowerCase().trim();
      const fingerprint = `${normalizedTitle}|${contentStart}`;

      // 检查是否存在相似内容
      let isDuplicate = false;
      for (const [existingFingerprint, existingItem] of seen.entries()) {
        if (
          isSimilar(fingerprint, existingFingerprint) ||
          normalizedTitle === existingItem.title.toLowerCase().trim()
        ) {
          // 找到重复，记录
          const group = duplicateGroups.find(
            (g) => g.kept === existingItem.id || g.removed.includes(item.id)
          );
          if (group) {
            group.removed.push(item.id);
          } else {
            duplicateGroups.push({
              kept: existingItem.id,
              removed: [item.id],
            });
          }
          isDuplicate = true;
          break;
        }
      }

      if (!isDuplicate) {
        seen.set(fingerprint, item);
      }
    }

    return {
      uniqueItems: Array.from(seen.values()),
      duplicatesRemoved: items.length - seen.size,
      duplicateGroups,
    };
  },
});

// 简单的相似度检查
function isSimilar(str1: string, str2: string): boolean {
  if (str1 === str2) return true;

  // Jaccard 相似度
  const set1 = new Set(str1.split(/\s+/));
  const set2 = new Set(str2.split(/\s+/));

  const intersection = new Set([...set1].filter((x) => set2.has(x)));
  const union = new Set([...set1, ...set2]);

  const similarity = intersection.size / union.size;
  return similarity > 0.8;
}
