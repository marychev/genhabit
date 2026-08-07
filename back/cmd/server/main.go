package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"syscall"
	"time"

	"github.com/genhabit/back/internal/httpapi"
	"github.com/genhabit/back/internal/storage"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "data/genhabit.db"
	}
	// каталог под файл базы должен существовать
	if err := os.MkdirAll(filepath.Dir(dbPath), 0o755); err != nil {
		log.Fatalf("создание каталога БД: %v", err)
	}

	store, err := storage.Open(dbPath)
	if err != nil {
		log.Fatalf("инициализация БД: %v", err)
	}
	defer store.Close()
	log.Printf("база SQLite: %s", dbPath)

	srv := &http.Server{
		Addr:         ":" + port,
		Handler:      httpapi.NewRouter(store),
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	// запускаем сервер в отдельной горутине
	go func() {
		log.Printf("GenHabit backend слушает на :%s", port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("ошибка сервера: %v", err)
		}
	}()

	// graceful shutdown по SIGINT/SIGTERM
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	<-stop

	log.Println("останавливаемся...")
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Fatalf("ошибка остановки: %v", err)
	}
}
