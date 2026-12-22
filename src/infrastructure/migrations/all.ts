import type { GameRules } from '../../content/game/types';
import type { Migration } from './migrate';
import { migrateV1ToV2 } from './v1-to-v2';
import { migrateV2ToV3 } from './v2-to-v3';
import { migrateV3ToV4 } from './v3-to-v4';
import { migrateV4ToV5 } from './v4-to-v5';
import { migrateV5ToV6 } from './v5-to-v6';
import { migrateV6ToV7 } from './v6-to-v7';
import { migrateV7ToV8 } from './v7-to-v8';
import { migrateV8ToV9 } from './v8-to-v9';
import { migrateV9ToV10 } from './v9-to-v10';
import { migrateV10ToV11 } from './v10-to-v11';
import { migrateV11ToV12 } from './v11-to-v12';
import { migrateV12ToV13 } from './v12-to-v13';
import { migrateV13ToV14 } from './v13-to-v14';
import { migrateV14ToV15 } from './v14-to-v15';
import { migrateV15ToV16 } from './v15-to-v16';
import { migrateV16ToV17 } from './v16-to-v17';
import { migrateV17ToV18 } from './v17-to-v18';
import { migrateV18ToV19 } from './v18-to-v19';
import { migrateV19ToV20 } from './v19-to-v20';
import { migrateV20ToV21 } from './v20-to-v21';
import { migrateV21ToV22 } from './v21-to-v22';
import { migrateV22ToV23 } from './v22-to-v23';
import { migrateV23ToV24 } from './v23-to-v24';
import { migrateV24ToV25 } from './v24-to-v25';

export const migrationsFor = (rules: GameRules, utcOffsetMin: number): Readonly<Record<number, Migration>> =>
  ({ 1: migrateV1ToV2(rules), 2: migrateV2ToV3, 3: migrateV3ToV4, 4: migrateV4ToV5, 5: migrateV5ToV6, 6: migrateV6ToV7, 7: migrateV7ToV8, 8: migrateV8ToV9(rules, utcOffsetMin), 9: migrateV9ToV10, 10: migrateV10ToV11, 11: migrateV11ToV12, 12: migrateV12ToV13, 13: migrateV13ToV14, 14: migrateV14ToV15(rules), 15: migrateV15ToV16(rules), 16: migrateV16ToV17, 17: migrateV17ToV18, 18: migrateV18ToV19(rules), 19: migrateV19ToV20(rules), 20: migrateV20ToV21, 21: migrateV21ToV22, 22: migrateV22ToV23, 23: migrateV23ToV24, 24: migrateV24ToV25 });
