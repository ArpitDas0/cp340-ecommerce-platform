import { randomUUID } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { reviewLimits } from '../src/features/reviews/types.ts';
import type { Review } from '../src/features/reviews/types.ts';
import type { ReviewStore } from './reviews.ts';

export function localReviewStore(directory: string): ReviewStore {
  return {
    list(productId) {
      const folder = join(directory, productId);
      if (!existsSync(folder)) return [];
      return readdirSync(folder)
        .filter((name) => name.endsWith('.json'))
        .map((name) => {
          const filename = join(folder, name);
          return { filename, modified: statSync(filename).mtimeMs };
        })
        .sort((left, right) => right.modified - left.modified)
        .slice(0, reviewLimits.list)
        .map(({ filename }): Review => JSON.parse(readFileSync(filename, 'utf8')));
    },
    save(productId, review) {
      const folder = join(directory, productId);
      mkdirSync(folder, { recursive: true });
      const filename = join(folder, `${review.id}.json`);
      if (existsSync(filename)) return;

      // Publish a complete file in one step so concurrent reads cannot see a partial review.
      const temporary = join(folder, `${randomUUID()}.tmp`);
      try {
        writeFileSync(temporary, JSON.stringify(review));
        renameSync(temporary, filename);
      } finally {
        rmSync(temporary, { force: true });
      }
    },
  };
}
