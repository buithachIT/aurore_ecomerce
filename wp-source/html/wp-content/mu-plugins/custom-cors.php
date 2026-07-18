<?php
/*
Plugin Name: Custom CORS for localhost:3000
Description: Handle CORS headers for requests from localhost:3000 with credentials support.
Version: 1.1
Author: Your Name
*/

/**
 * Allowed browser origins for credentialed GraphQL requests.
 *
 * @return string[]
 */
function aurore_cors_allowed_origins(): array {
	$origins = [
		'http://localhost:3000',
	];

	// Production: define('AURORE_FRONTEND_ORIGIN', 'https://shop.yourdomain.com');
	if ( defined( 'AURORE_FRONTEND_ORIGIN' ) && AURORE_FRONTEND_ORIGIN ) {
		$origins[] = AURORE_FRONTEND_ORIGIN;
	}

	return array_values( array_unique( $origins ) );
}

/**
 * Resolve a request Origin if it is allowlisted.
 */
function aurore_cors_request_origin(): string {
	$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

	return in_array( $origin, aurore_cors_allowed_origins(), true ) ? $origin : '';
}

/**
 * Preflight: answer OPTIONS before WPGraphQL overwrites headers with "*".
 */
add_action(
	'init',
	static function () {
		$origin = aurore_cors_request_origin();
		if ( ! $origin ) {
			return;
		}

		if ( ( $_SERVER['REQUEST_METHOD'] ?? '' ) !== 'OPTIONS' ) {
			return;
		}

		header( "Access-Control-Allow-Origin: {$origin}" );
		header( 'Access-Control-Allow-Credentials: true' );
		header( 'Access-Control-Allow-Methods: GET, POST, OPTIONS' );
		header( 'Access-Control-Allow-Headers: Authorization, Content-Type, X-JWT-Auth, X-JWT-Refresh, woocommerce-session' );
		header( 'Access-Control-Expose-Headers: X-JWT-Auth, X-JWT-Refresh, woocommerce-session' );
		header( 'Access-Control-Max-Age: 600' );
		http_response_code( 200 );
		exit( 0 );
	}
);

/**
 * Actual GraphQL responses: replace WPGraphQL's default "*" so credentials work.
 */
add_filter(
	'graphql_response_headers_to_send',
	static function ( array $headers ): array {
		$origin = aurore_cors_request_origin();
		if ( ! $origin ) {
			return $headers;
		}

		$headers['Access-Control-Allow-Origin']      = $origin;
		$headers['Access-Control-Allow-Credentials'] = 'true';
		$headers['Access-Control-Allow-Methods']     = 'GET, POST, OPTIONS';
		$headers['Access-Control-Allow-Headers']     = 'Authorization, Content-Type, X-JWT-Auth, X-JWT-Refresh, woocommerce-session';
		$headers['Access-Control-Expose-Headers']    = 'X-JWT-Auth, X-JWT-Refresh, woocommerce-session';

		return $headers;
	},
	99
);
