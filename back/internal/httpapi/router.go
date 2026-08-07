package httpapi

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"strconv"
	"time"

	"github.com/genhabit/back/internal/storage"
)

// NewRouter собирает HTTP-маршруты приложения.
func NewRouter(store *storage.Store) http.Handler {
	api := &api{store: store}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", api.handleHealth)
	mux.HandleFunc("POST /api/events", api.handleCreateEvent)
	mux.HandleFunc("GET /api/events", api.handleListEvents)

	// Разрешённый origin настраивается через env; по умолчанию — любой (dev).
	origin := os.Getenv("CORS_ORIGIN")
	if origin == "" {
		origin = "*"
	}
	return withCORS(mux, origin)
}

type api struct {
	store *storage.Store
}

func (a *api) handleHealth(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{
		"status":  "ok",
		"service": "genhabit-back",
	})
}

// handleCreateEvent фиксирует новый «крестик». Время можно передать в теле
// (created_at) — для офлайн/фоновой синхронизации; иначе берём серверное.
func (a *api) handleCreateEvent(w http.ResponseWriter, r *http.Request) {
	ts := time.Now()
	var body struct {
		CreatedAt *time.Time `json:"created_at"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err == nil && body.CreatedAt != nil {
		ts = *body.CreatedAt
	}

	event, err := a.store.CreateEvent(ts)
	if err != nil {
		log.Printf("создание события: %v", err)
		writeError(w, http.StatusInternalServerError, "не удалось сохранить событие")
		return
	}
	writeJSON(w, http.StatusCreated, event)
}

// handleListEvents отдаёт последние события (?limit=N). Дефолт и потолок
// лимита живут в storage.ListEvents — здесь только парсим значение.
func (a *api) handleListEvents(w http.ResponseWriter, r *http.Request) {
	limit := 0 // 0 → storage подставит дефолт
	if v := r.URL.Query().Get("limit"); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			limit = n
		}
	}
	events, err := a.store.ListEvents(limit)
	if err != nil {
		log.Printf("список событий: %v", err)
		writeError(w, http.StatusInternalServerError, "не удалось получить события")
		return
	}
	writeJSON(w, http.StatusOK, events)
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

// withCORS разрешает запросы с фронта (origin задаётся вызывающим).
func withCORS(next http.Handler, origin string) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", origin)
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
