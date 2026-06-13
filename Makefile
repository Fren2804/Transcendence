COMPOSE = docker compose

all: .env-check certs up

.env-check:
	@if [ ! -f .env ]; then \
		echo "Copying .env.example to .env in root..."; \
		cp .env.example .env; \
	fi
	@if [ ! -f src/frontend/.env ]; then \
		echo "Copying .env.example to .env in src/frontend..."; \
		cp src/frontend/.env.example src/frontend/.env; \
	fi
	@if [ ! -f src/backend/.env ]; then \
		echo "Copying .env.example to .env in src/backend..."; \
		cp src/backend/.env.example src/backend/.env; \
	fi

# Generates a self-signed SSL certificate for localhost (valid 365 days).
# The browser will show a warning on first visit — click "Advanced" to proceed.
certs:
	@mkdir -p src/nginx/certs
	@if [ ! -f src/nginx/certs/cert.pem ]; then \
		openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
			-keyout src/nginx/certs/key.pem \
			-out src/nginx/certs/cert.pem \
			-subj "/C=ES/ST=Madrid/L=Madrid/O=42/OU=42/CN=localhost" 2>/dev/null; \
		echo "Self-signed SSL certificate generated in src/nginx/certs/"; \
	fi

up:
	$(COMPOSE) up --build

down:
	$(COMPOSE) down

build:
	$(COMPOSE) build

restart:
	$(COMPOSE) down
	$(COMPOSE) up --build

logs:
	$(COMPOSE) logs -f

logs-backend:
	$(COMPOSE) logs -f backend

clean:
	$(COMPOSE) down -v --rmi all --remove-orphans

clean_strict:
	@docker compose -f docker-compose.yml down
	@docker system prune -af
	@-docker volume rm `docker volume ls -q`
	@-docker network rm `docker network ls -q`

fclean: clean
	docker system prune -f

re: fclean all

.PHONY: up down build logs clean restart clean_strict fclean re certs
