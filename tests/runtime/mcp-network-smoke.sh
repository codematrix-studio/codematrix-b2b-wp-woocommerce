#!/usr/bin/env bash
set -euo pipefail

: "${WP_PATH:?WP_PATH must point to the disposable WordPress installation}"

WP_CLI=(php wp-cli.phar --path="$WP_PATH")
MCP_URL="http://127.0.0.1:8080/wp-json/mcp/mcp-adapter-default-server"
SERVER_LOG="${RUNNER_TEMP:-/tmp}/codematrix-mcp-http-server.log"
WORK_DIR="${RUNNER_TEMP:-/tmp}/codematrix-mcp-http"
mkdir -p "$WORK_DIR"

# Create a one-use Application Password for the disposable CI administrator.
# Match the HTTP host/port so WordPress does not redirect REST requests to the install-time URL.
"${WP_CLI[@]}" option update home http://127.0.0.1:8080 >/dev/null
"${WP_CLI[@]}" option update siteurl http://127.0.0.1:8080 >/dev/null

APP_PASSWORD=$("${WP_CLI[@]}" eval '$result = wp_create_application_password( 1, array( "name" => "CodeMatrix MCP network CI" ) ); if ( is_wp_error( $result ) ) { fwrite( STDERR, $result->get_error_message() ); exit( 1 ); } echo $result[0];')
test -n "$APP_PASSWORD"

# Route non-file requests through WordPress so the PHP built-in server can serve REST endpoints.
cat > "$WP_PATH/router.php" <<'PHP'
<?php
$path = parse_url( $_SERVER['REQUEST_URI'], PHP_URL_PATH );
$file = __DIR__ . $path;
if ( '/' !== $path && is_file( $file ) ) {
	return false;
}
require __DIR__ . '/index.php';
PHP

php -S 127.0.0.1:8080 -t "$WP_PATH" "$WP_PATH/router.php" > "$SERVER_LOG" 2>&1 &
SERVER_PID=$!
cleanup() {
	kill "$SERVER_PID" >/dev/null 2>&1 || true
}
trap cleanup EXIT

HTTP_READY=0
for attempt in $(seq 1 30); do
	HTTP_STATUS=$(curl -sS -o /dev/null -w '%{http_code}' http://127.0.0.1:8080/wp-json/ || true)
	if [[ "$HTTP_STATUS" == "200" ]]; then
		HTTP_READY=1
		break
	fi
	sleep 1
done
if [[ "$HTTP_READY" != "1" ]]; then
	cat "$SERVER_LOG"
	echo "FAIL: WordPress HTTP server did not become ready"
	exit 1
fi
echo "PASS: WordPress REST API is reachable over a real HTTP socket"

AUTH_STATUS=$(curl -sS -o "$WORK_DIR/user.json" -w '%{http_code}' -u "admin:$APP_PASSWORD" http://127.0.0.1:8080/wp-json/wp/v2/users/me)
[[ "$AUTH_STATUS" == "200" ]]
grep -q '"id":1' "$WORK_DIR/user.json"
echo "PASS: WordPress Application Password authenticates the administrator over HTTP"

UNAUTH_STATUS=$(curl -sS -o "$WORK_DIR/unauthorized.json" -w '%{http_code}' \
	-H 'Content-Type: application/json' \
	-H 'Accept: application/json, text/event-stream' \
	-X POST \
	--data '{"jsonrpc":"2.0","id":99,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"anonymous-network-ci","version":"1.0.0"}}}' \
	"$MCP_URL")
if [[ "$UNAUTH_STATUS" -lt 400 ]]; then
	echo "FAIL: anonymous MCP initialize request unexpectedly returned HTTP $UNAUTH_STATUS"
	exit 1
fi
echo "PASS: anonymous MCP initialize request is denied over HTTP"

INIT_STATUS=$(curl -sS -D "$WORK_DIR/initialize.headers" -o "$WORK_DIR/initialize.body" -w '%{http_code}' \
	-u "admin:$APP_PASSWORD" \
	-H 'Content-Type: application/json' \
	-H 'Accept: application/json, text/event-stream' \
	-X POST \
	--data '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"codematrix-network-ci","version":"1.0.0"}}}' \
	"$MCP_URL")
[[ "$INIT_STATUS" == "200" ]]
SESSION_ID=$(grep -i '^Mcp-Session-Id:' "$WORK_DIR/initialize.headers" | tail -n1 | cut -d ' ' -f2 | tr -d '\r')
test -n "$SESSION_ID"
echo "PASS: authenticated MCP initialize request returns a session ID"

NOTIFICATION_STATUS=$(curl -sS -o "$WORK_DIR/initialized.body" -w '%{http_code}' \
	-u "admin:$APP_PASSWORD" \
	-H 'Content-Type: application/json' \
	-H 'Accept: application/json, text/event-stream' \
	-H "Mcp-Session-Id: $SESSION_ID" \
	-H 'MCP-Protocol-Version: 2025-11-25' \
	-X POST \
	--data '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
	"$MCP_URL")
[[ "$NOTIFICATION_STATUS" == "202" ]]
echo "PASS: MCP initialized notification is accepted over HTTP"

TOOLS_STATUS=$(curl -sS -o "$WORK_DIR/tools.json" -w '%{http_code}' \
	-u "admin:$APP_PASSWORD" \
	-H 'Content-Type: application/json' \
	-H 'Accept: application/json, text/event-stream' \
	-H "Mcp-Session-Id: $SESSION_ID" \
	-H 'MCP-Protocol-Version: 2025-11-25' \
	-X POST \
	--data '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}' \
	"$MCP_URL")
[[ "$TOOLS_STATUS" == "200" ]]
grep -q 'mcp-adapter-execute-ability' "$WORK_DIR/tools.json"
echo "PASS: external MCP client can list tools through the network endpoint"

DISCOVER_STATUS=$(curl -sS -o "$WORK_DIR/discovery.json" -w '%{http_code}' \
	-u "admin:$APP_PASSWORD" \
	-H 'Content-Type: application/json' \
	-H 'Accept: application/json, text/event-stream' \
	-H "Mcp-Session-Id: $SESSION_ID" \
	-H 'MCP-Protocol-Version: 2025-11-25' \
	-X POST \
	--data '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"mcp-adapter-discover-abilities","arguments":{}}}' \
	"$MCP_URL")
[[ "$DISCOVER_STATUS" == "200" ]]
grep -q 'b2bking/get-guide' "$WORK_DIR/discovery.json"
echo "PASS: external MCP client can discover B2BKing abilities through the network endpoint"

# Revoke the temporary credential before the job exits.
"${WP_CLI[@]}" eval '$user = get_user_by( "login", "admin" ); foreach ( WP_Application_Passwords::get_user_application_passwords( $user->ID ) as $password ) { if ( "CodeMatrix MCP network CI" === $password["name"] ) { WP_Application_Passwords::delete_application_password( $user->ID, $password["uuid"] ); } }'
echo "PASS: temporary Application Password is revoked"
