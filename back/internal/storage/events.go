package storage

import (
	"fmt"
	"time"
)

// Пределы выборки списка событий (единый владелец правила).
const (
	defaultEventLimit = 100
	maxEventLimit     = 1000
)

// Event — «крестик»: зафиксированное действие (сигарета) в момент created_at.
type Event struct {
	ID        int64     `json:"id"`
	CreatedAt time.Time `json:"created_at"`
}

// CreateEvent сохраняет новый «крестик» с указанным временем.
func (s *Store) CreateEvent(ts time.Time) (Event, error) {
	// секундной точности достаточно; так ответ на запись совпадает с тем,
	// что реально хранится и вернётся в GET (важно для фоновой синхронизации).
	ts = ts.UTC().Truncate(time.Second)
	res, err := s.db.Exec(
		`INSERT INTO events (created_at) VALUES (?)`,
		ts.Format(time.RFC3339),
	)
	if err != nil {
		return Event{}, fmt.Errorf("вставка события: %w", err)
	}
	id, err := res.LastInsertId()
	if err != nil {
		return Event{}, fmt.Errorf("id вставки: %w", err)
	}
	return Event{ID: id, CreatedAt: ts}, nil
}

// ListEvents возвращает последние события, максимум limit штук (новые сверху).
// limit <= 0 → дефолт; сверху ограничен maxEventLimit, чтобы одно кривое
// значение из query не привело к огромной преаллокации слайса.
func (s *Store) ListEvents(limit int) ([]Event, error) {
	if limit <= 0 {
		limit = defaultEventLimit
	}
	if limit > maxEventLimit {
		limit = maxEventLimit
	}
	rows, err := s.db.Query(
		`SELECT id, created_at FROM events ORDER BY id DESC LIMIT ?`,
		limit,
	)
	if err != nil {
		return nil, fmt.Errorf("выборка событий: %w", err)
	}
	defer rows.Close()

	events := make([]Event, 0, limit)
	for rows.Next() {
		var (
			e  Event
			ts string
		)
		if err := rows.Scan(&e.ID, &ts); err != nil {
			return nil, fmt.Errorf("чтение строки: %w", err)
		}
		if e.CreatedAt, err = time.Parse(time.RFC3339, ts); err != nil {
			return nil, fmt.Errorf("разбор времени: %w", err)
		}
		events = append(events, e)
	}
	return events, rows.Err()
}
