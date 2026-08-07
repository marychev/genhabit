package storage

import (
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite" // чистый Go-драйвер SQLite (без cgo), имя драйвера — "sqlite"
)

// Store — обёртка над локальной базой SQLite (личное офлайн-приложение).
type Store struct {
	db *sql.DB
}

// Open открывает (создаёт при отсутствии) базу по пути path и применяет схему.
func Open(path string) (*Store, error) {
	db, err := sql.Open("sqlite", path)
	if err != nil {
		return nil, fmt.Errorf("открытие базы: %w", err)
	}
	// SQLite не любит параллельные записи — одного соединения достаточно и безопаснее.
	db.SetMaxOpenConns(1)

	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("проверка соединения: %w", err)
	}

	s := &Store{db: db}
	if err := s.migrate(); err != nil {
		return nil, fmt.Errorf("миграция схемы: %w", err)
	}
	return s, nil
}

// Close закрывает соединение с базой.
func (s *Store) Close() error {
	return s.db.Close()
}

// migrate создаёт таблицы, если их ещё нет.
func (s *Store) migrate() error {
	const schema = `
CREATE TABLE IF NOT EXISTS events (
	id         INTEGER PRIMARY KEY AUTOINCREMENT,
	created_at TEXT NOT NULL   -- момент действия («крестик»), RFC3339 в UTC
);
CREATE INDEX IF NOT EXISTS idx_events_created_at ON events (created_at);
`
	_, err := s.db.Exec(schema)
	return err
}
