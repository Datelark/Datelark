<?php
/**
 * Tests for the late escaping of built block output.
 *
 * @package Datelark
 */

namespace Datelark\Tests;

use Datelark\Html;

/**
 * Html tests.
 */
class HtmlTest extends TestCase {

	public function test_built_markup_passes_unchanged(): void {
		$html = '<form class="datelark-goto" method="get" action="/calendar/" inert data-wp-on--submit="actions.goToDate">'
			. '<label for="d">Go to date</label><input type="date" id="d" name="datelark_month" min="2027-01-01" max="2027-04-30" required autocomplete="off">'
			. '<button type="submit" class="wp-element-button" aria-disabled="true">Go</button></form>'
			. '<a href="webcal://example.org/feed/" rel="nofollow" data-wp-bind--href="context.url" aria-current="page">Subscribe</a>'
			. '<time datetime="2027-03-14T19:30">14 March 2027</time>'
			. '<li style="--datelark-cat:#123456" data-wp-class--is-picked="state.picked" hidden>x</li>';
		$this->assertSame( self::tags( $html ), self::tags( Html::kses( $html ) ) );
		$this->assertSame( wp_strip_all_tags( $html ), wp_strip_all_tags( Html::kses( $html ) ) );
	}

	/**
	 * Each tag with its attributes, in any order WordPress prints them.
	 *
	 * @param string $html HTML.
	 * @return array<int, array{0: string, 1: array<string, mixed>}>
	 */
	private static function tags( string $html ): array {
		$tags      = array();
		$processor = new \WP_HTML_Tag_Processor( $html );
		while ( $processor->next_tag( array( 'tag_closers' => 'visit' ) ) ) {
			$attributes = array();
			foreach ( (array) $processor->get_attribute_names_with_prefix( '' ) as $name ) {
				$attributes[ $name ] = $processor->get_attribute( $name );
			}
			ksort( $attributes );
			$tags[] = array( ( $processor->is_tag_closer() ? '/' : '' ) . $processor->get_tag(), $attributes );
		}
		return $tags;
	}

	public function test_scripts_and_handlers_are_removed(): void {
		$html = '<span onclick="alert(1)">a</span><script>alert(2)</script><a href="javascript:alert(3)">b</a>';
		$out  = Html::kses( $html );
		$this->assertStringNotContainsString( 'onclick', $out );
		$this->assertStringNotContainsString( '<script', $out );
		$this->assertStringNotContainsString( 'javascript:', $out );
	}

	public function test_a_translated_date_range_is_escaped(): void {
		$filter = static fn( $translation, $text ) => '%1$s to %2$s' === $text ? '%1$s <img src=x onerror=alert(1)> %2$s' : $translation;
		add_filter( 'gettext', $filter, 10, 2 );
		try {
			$event = self::factory()->post->create(
				array(
					'post_type'   => 'datelark_event',
					'post_status' => 'publish',
				)
			);
			$row   = (object) array(
				'start_local' => '2027-03-14 10:00:00',
				'end_local'   => '2027-03-16 12:00:00',
				'all_day'     => 0,
			);
			$items = \Datelark\Details::when_items( $row, $event );
		} finally {
			remove_filter( 'gettext', $filter, 10 );
		}
		$this->assertStringNotContainsString( '<img', $items[0][1] );
		$this->assertStringContainsString( '&lt;img', $items[0][1] );
	}
}
