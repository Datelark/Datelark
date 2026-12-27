/**
 * Counts visits with Cloudflare Web Analytics, and visits and clicks on the links
 * that matter with PostHog (EU servers). No cookies, no recordings, no form contents.
 * The button on privacy.html turns both off in one browser.
 * Shared by the landing pages and the docs. Browsers keep this file for four hours:
 * after a change, raise the ?v= number in every page and in docs-site/astro.config.mjs.
 */
( () => {
	// The only thing ever stored, and only for people who turn counting off.
	const KEY = 'datelark-counting';
	const isOff = () => {
		try {
			return window.localStorage.getItem( KEY ) === 'off';
		} catch {
			return false;
		}
	};

	const button = document.getElementById( 'counting' );
	if ( button ) {
		const status = document.getElementById( 'counting-status' );
		const label = () => {
			button.textContent = isOff()
				? 'Count my visits again'
				: "Don't count my visits";
		};
		button.addEventListener( 'click', () => {
			try {
				if ( isOff() ) {
					window.localStorage.removeItem( KEY );
				} else {
					window.localStorage.setItem( KEY, 'off' );
				}
				status.textContent = isOff()
					? 'Done. Visits from this browser are no longer counted.'
					: 'Visits from this browser are counted again.';
			} catch {
				status.textContent =
					'Your browser does not let this website remember your choice.';
			}
			label();
		} );
		label();
		button.hidden = false;
	}

	// Local previews and forks don't count.
	if ( window.location.hostname !== 'datelark.net' || isOff() ) {
		return;
	}

	const beacon = document.createElement( 'script' );
	beacon.defer = true;
	beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
	beacon.dataset.cfBeacon = '{"token": "24295453ea8a48cabe668f20ac566788"}';
	document.head.append( beacon );

	// PostHog's own "respect_dnt" setting has no effect in cookieless mode.
	if (
		window.navigator.doNotTrack === '1' ||
		window.navigator.globalPrivacyControl
	) {
		return;
	}

	// PostHog's own loader: https://posthog.com/docs/libraries/js (method list shortened).
	/* eslint-disable */
	!function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once unregister on opt_in_capturing opt_out_capturing has_opted_out_capturing get_distinct_id get_session_id set_config debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
	/* eslint-enable */

	// Always through window: the loaded library replaces the loader's object.
	let started = false;
	const start = () => {
		if ( started ) {
			return;
		}
		started = true;
		window.posthog.init( 'phc_wVon3anBhBWejLeUZd8Lwskuj2b3dHy4Ey937D7QJhqC', {
			api_host: 'https://eu.i.posthog.com',
			defaults: '2026-08-30',
			cookieless_mode: 'always',
			person_profiles: 'never',
			// Once per page: not again after a reload, or a jump to a #section.
			capture_pageview:
				window.performance.getEntriesByType( 'navigation' )[ 0 ]?.type !==
				'reload',
			autocapture: false,
			rageclick: false,
			capture_dead_clicks: false,
			capture_heatmaps: false,
			capture_performance: false,
			capture_exceptions: false,
			disable_session_recording: true,
			disable_surveys: true,
			disable_conversations: true,
			disable_external_dependency_loading: true,
			advanced_disable_flags: true,
		} );
	};

	// The first match names the event.
	const links = [
		[ 'download_clicked', /github\.com\/Datelark\/Datelark\/releases\/latest\/download\// ],
		[ 'demo_clicked', /^https:\/\/playground\.wordpress\.net\// ],
		[ 'pro_checkout_clicked', /^https:\/\/checkout\.freemius\.com\// ],
		[ 'free_move_email_clicked', /^mailto:contact@datelark\.net\?subject=Free/ ],
		[ 'donate_clicked', /^https:\/\/datelark\.net\/donate/ ],
		[ 'github_clicked', /^https:\/\/github\.com\/Datelark\// ],
	];
	const counted = new Set();
	const count = ( event ) => {
		const link = event.target.closest?.( 'a[href]' );
		// "auxclick" is also the right button; only the middle one opens a link.
		if ( ! link || event.button > 1 ) {
			return;
		}
		const match = links.find( ( [ , address ] ) => address.test( link.href ) );
		// A second click on the same kind of link is the same decision.
		if ( match && ! isOff() && ! counted.has( match[ 0 ] ) ) {
			counted.add( match[ 0 ] );
			start();
			// The page may be about to close, so send now in a way that survives it.
			window.posthog.capture(
				match[ 0 ],
				{ link_text: link.textContent.trim().slice( 0, 60 ) },
				{ send_instantly: true, transport: 'sendBeacon' }
			);
		}
	};
	document.addEventListener( 'click', count );
	document.addEventListener( 'auxclick', count );

	// After the page is ready, so counting never slows it down.
	if ( document.readyState === 'complete' ) {
		start();
	} else {
		window.addEventListener( 'load', start );
	}
} )();
