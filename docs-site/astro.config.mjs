// Datelark user documentation, published at https://datelark.net/docs/.
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const section = ( label, directory ) => ( {
	label,
	items: [ { autogenerate: { directory } } ],
} );

export default defineConfig( {
	site: 'https://datelark.net',
	base: '/docs',
	trailingSlash: 'always',
	integrations: [
		starlight( {
			title: 'Datelark docs',
			description:
				'How to use Datelark and Datelark Pro, the light events calendar for WordPress.',
			logo: { src: './src/assets/logo.png', alt: 'Datelark' },
			favicon: '/favicon.png',
			customCss: [ './src/styles/datelark.css' ],
			social: [
				{
					icon: 'github',
					label: 'GitHub',
					href: 'https://github.com/Datelark/Datelark',
				},
			],
			editLink: {
				baseUrl:
					'https://github.com/Datelark/Datelark/edit/main/docs-site/',
			},
			lastUpdated: false,
			head: [
				// Cloudflare Web Analytics, as on the landing page: cookie-free visit counts.
				{
					tag: 'script',
					attrs: {
						defer: true,
						src: 'https://static.cloudflareinsights.com/beacon.min.js',
						'data-cf-beacon':
							'{"token": "24295453ea8a48cabe668f20ac566788"}',
					},
				},
				// PostHog without cookies: the landing page's script, site/analytics.js.
				{
					tag: 'script',
					attrs: { defer: true, src: '/analytics.js' },
				},
			],
			sidebar: [
				{ label: 'Home', link: '/' },
				section( 'Getting started', 'getting-started' ),
				section( 'Creating events', 'events' ),
				section( 'Showing events', 'display' ),
				section( 'Calendar apps', 'calendar-apps' ),
				section( 'Switching from The Events Calendar', 'switching' ),
				section( 'Datelark Pro', 'pro' ),
				section( 'Search engines, privacy and speed', 'seo-privacy' ),
				section( 'Help', 'help' ),
				section( 'Reference', 'reference' ),
				{ label: 'Back to datelark site', link: 'https://datelark.net/' },
			],
		} ),
	],
} );
