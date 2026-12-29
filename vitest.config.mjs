import { defineConfig } from 'vitest/config';

// Every test runs once in each of these browser time zones: dates that are
// right on UTC, where CI runs, can be hours or a day off everywhere else.
const ZONES = [
	'UTC',
	'Africa/Casablanca',
	'America/Los_Angeles',
	'Pacific/Auckland',
];

export default defineConfig( {
	test: {
		// Only unit tests: Playwright owns tests/e2e.
		include: [ 'tests/js/**/*.test.js' ],
		environment: 'node',
		// TZ is read by the process, so each test file needs a process of its own.
		pool: 'forks',
		projects: ZONES.map( ( zone ) => ( {
			extends: true,
			test: { name: zone, env: { TZ: zone } },
		} ) ),
	},
} );
