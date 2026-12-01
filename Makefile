-include local.mk
NAME := tg-gateway
DEST ?= /opt/$(NAME)
SERVICE := $(NAME)

.PHONY: deploy restart status logs

deploy: release
	pnpm build && \
	  rsync -av dist/ $(DEST)/dist/ && \
	  cp package.json pnpm-lock.yaml $(DEST)/
	cd $(DEST) && rm -rf node_modules && CI=true pnpm install --prod --no-frozen-lockfile
	sudo systemctl restart $(SERVICE).service

restart:
	sudo systemctl restart $(SERVICE).service

status:
	sudo systemctl status $(SERVICE).service --no-pager

logs:
	journalctl -u $(SERVICE).service -n 50 -f

CATV := npx -y commit-and-tag-version@13.3.0

.PHONY: check-clean release

check-clean:
	@test -z "$$(git status --porcelain)" || { echo "ERROR: hay cambios sin commitear; commitea antes de desplegar"; exit 1; }

release: check-clean
	$(CATV)
	git push --follow-tags
