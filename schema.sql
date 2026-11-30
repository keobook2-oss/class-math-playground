-- 배포 때 BAZE 가 이 파일을 D1 에 적용한다. 바꿀 때는 기존 표를 지우지 말고 더하기만 한다.
CREATE TABLE IF NOT EXISTS grades (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 30),
  position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS units (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  grade_id INTEGER NOT NULL REFERENCES grades(id) ON DELETE RESTRICT,
  name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 80),
  position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS games (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER NOT NULL REFERENCES units(id) ON DELETE RESTRICT,
  title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 100),
  description TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  thumbnail TEXT NOT NULL DEFAULT '',
  mode TEXT NOT NULL DEFAULT 'tab' CHECK(mode IN ('tab', 'embed')),
  published INTEGER NOT NULL DEFAULT 1 CHECK(published IN (0, 1)),
  position INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS games_unit_order ON games(unit_id, position, id);
CREATE INDEX IF NOT EXISTS units_grade_order ON units(grade_id, position, id);
CREATE TABLE IF NOT EXISTS worksheets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER NOT NULL REFERENCES units(id) ON DELETE RESTRICT,
  title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 100),
  description TEXT NOT NULL DEFAULT '',
  published INTEGER NOT NULL DEFAULT 1 CHECK(published IN (0,1)),
  position INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS worksheets_unit_order ON worksheets(unit_id,position,id);
-- 기존 학습지와 파일 연결은 보존하고 신규 학습지는 학년별 내부 보관함에 넣는다.
-- 이 보관함은 활동 단원이나 학년·단원 관리에 표시하지 않는다.
CREATE TABLE IF NOT EXISTS worksheet_storage_units (
  grade_id INTEGER PRIMARY KEY REFERENCES grades(id) ON DELETE RESTRICT,
  unit_id INTEGER NOT NULL UNIQUE REFERENCES units(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS worksheet_links (
  worksheet_id INTEGER PRIMARY KEY REFERENCES worksheets(id) ON DELETE CASCADE,
  url TEXT NOT NULL CHECK(length(url) BETWEEN 1 AND 2048)
);
CREATE TABLE IF NOT EXISTS board_posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 100),
  url TEXT NOT NULL CHECK(length(url) BETWEEN 1 AND 2048),
  published INTEGER NOT NULL DEFAULT 1 CHECK(published IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS board_posts_public_order ON board_posts(published,id DESC);
CREATE TABLE IF NOT EXISTS material_files (
  id TEXT PRIMARY KEY,
  game_id INTEGER REFERENCES games(id) ON DELETE CASCADE,
  worksheet_id INTEGER REFERENCES worksheets(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  ready INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK(game_id IS NULL OR worksheet_id IS NULL)
);
CREATE INDEX IF NOT EXISTS material_files_game ON material_files(game_id);
CREATE INDEX IF NOT EXISTS material_files_worksheet ON material_files(worksheet_id);
CREATE TABLE IF NOT EXISTS playground_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
-- 최초 한 번만 준비한다. 관리자가 삭제한 학년·단원은 재배포 때 되살리지 않는다.
INSERT INTO grades(id,name,position) SELECT 1,'중1',0 WHERE NOT EXISTS(SELECT 1 FROM playground_meta WHERE key='initial_catalog');
INSERT INTO grades(id,name,position) SELECT 2,'중2',1 WHERE NOT EXISTS(SELECT 1 FROM playground_meta WHERE key='initial_catalog');
INSERT INTO grades(id,name,position) SELECT 3,'중3',2 WHERE NOT EXISTS(SELECT 1 FROM playground_meta WHERE key='initial_catalog');
INSERT INTO units(id,grade_id,name,position) SELECT 1,2,'유리수와 순환소수',0 WHERE NOT EXISTS(SELECT 1 FROM playground_meta WHERE key='initial_catalog');
INSERT INTO units(id,grade_id,name,position) SELECT 2,2,'지수법칙과 식의 계산',1 WHERE NOT EXISTS(SELECT 1 FROM playground_meta WHERE key='initial_catalog');
INSERT INTO units(id,grade_id,name,position) SELECT 3,2,'일차부등식과 연립방정식',2 WHERE NOT EXISTS(SELECT 1 FROM playground_meta WHERE key='initial_catalog');
INSERT INTO units(id,grade_id,name,position) SELECT 4,2,'일차함수',3 WHERE NOT EXISTS(SELECT 1 FROM playground_meta WHERE key='initial_catalog');
INSERT INTO units(id,grade_id,name,position) SELECT 5,2,'도형의 성질',4 WHERE NOT EXISTS(SELECT 1 FROM playground_meta WHERE key='initial_catalog');
INSERT INTO units(id,grade_id,name,position) SELECT 6,2,'도형의 닮음',5 WHERE NOT EXISTS(SELECT 1 FROM playground_meta WHERE key='initial_catalog');
INSERT INTO units(id,grade_id,name,position) SELECT 7,2,'피타고라스 정리',6 WHERE NOT EXISTS(SELECT 1 FROM playground_meta WHERE key='initial_catalog');
INSERT INTO units(id,grade_id,name,position) SELECT 8,2,'경우의 수와 확률',7 WHERE NOT EXISTS(SELECT 1 FROM playground_meta WHERE key='initial_catalog');
INSERT OR IGNORE INTO playground_meta(key,value) VALUES('initial_catalog','1');
CREATE TABLE IF NOT EXISTS rate_limit (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  window_start INTEGER NOT NULL
);

-- 소유자가 /admin 에서 바꾸는 값(src/content.ts 의 settings). value 는 JSON. 없으면 content.ts 의 기본값.
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT
);

-- _base 의 /admin 견본이 쓰는 문의 표. 새 템플릿은 자기 표로 바꾸거나 지운다(아직 배포 전일 때만).
CREATE TABLE IF NOT EXISTS inquiry (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  assignee TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
