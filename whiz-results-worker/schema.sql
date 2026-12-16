CREATE TABLE IF NOT EXISTS official_results (digest TEXT PRIMARY KEY CHECK(length(digest)=64), roll TEXT NOT NULL UNIQUE CHECK(length(roll)=7), name TEXT NOT NULL, father TEXT NOT NULL, marks INTEGER NOT NULL CHECK(marks BETWEEN 0 AND 100), scholarship INTEGER NOT NULL CHECK(scholarship IN (25,35,50,75)), tuition INTEGER NOT NULL CHECK(tuition IN (2375,4750,6175,7125)));
CREATE TABLE IF NOT EXISTS official_rate (hash TEXT PRIMARY KEY, period INTEGER NOT NULL, n INTEGER NOT NULL, bad INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS official_rate_period ON official_rate(period);
