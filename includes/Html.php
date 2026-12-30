<?php
/**
 * The last escaping step for HTML that Datelark builds in pieces: block
 * output passes through wp_kses() with the tags and attributes those pieces
 * use, right where it is printed.
 *
 * @package Datelark
 */

namespace Datelark;

defined( 'ABSPATH' ) || exit;

/**
 * Late escaping of built HTML.
 */
final class Html {

	/**
	 * Attributes every allowed tag may carry: WordPress's global ones, the
	 * Interactivity API's directives (data-wp-*), and the few ARIA and
	 * state attributes Datelark's markup uses.
	 */
	private const GLOBAL_ATTRIBUTES = array(
		'aria-controls'    => true,
		'aria-current'     => true,
		'aria-describedby' => true,
		'aria-details'     => true,
		'aria-disabled'    => true,
		'aria-expanded'    => true,
		'aria-hidden'      => true,
		'aria-label'       => true,
		'aria-labelledby'  => true,
		'aria-live'        => true,
		'aria-pressed'     => true,
		'class'            => true,
		'data-*'           => true,
		'dir'              => true,
		'hidden'           => true,
		'id'               => true,
		'inert'            => true,
		'lang'             => true,
		'role'             => true,
		'style'            => true,
		'tabindex'         => true,
		'title'            => true,
	);

	/**
	 * Tags beyond those allowed in post content, with their own attributes.
	 */
	private const EXTRA_TAGS = array(
		'a'        => array(
			'href'     => true,
			'rel'      => true,
			'target'   => true,
			'download' => true,
			'hreflang' => true,
			'type'     => true,
		),
		'button'   => array(
			'type'     => true,
			'name'     => true,
			'value'    => true,
			'disabled' => true,
			'form'     => true,
		),
		'details'  => array( 'open' => true ),
		'form'     => array(
			'action' => true,
			'method' => true,
			'name'   => true,
		),
		'iframe'   => array(
			'src'            => true,
			'loading'        => true,
			'referrerpolicy' => true,
			'sandbox'        => true,
			'allow'          => true,
			'width'          => true,
			'height'         => true,
		),
		'img'      => array(
			'srcset'        => true,
			'sizes'         => true,
			'decoding'      => true,
			'fetchpriority' => true,
		),
		'input'    => array(
			'type'         => true,
			'name'         => true,
			'value'        => true,
			'min'          => true,
			'max'          => true,
			'maxlength'    => true,
			'step'         => true,
			'required'     => true,
			'autocomplete' => true,
			'placeholder'  => true,
			'readonly'     => true,
			'checked'      => true,
			'disabled'     => true,
			'form'         => true,
			'inputmode'    => true,
			'enterkeyhint' => true,
			'size'         => true,
		),
		'label'    => array( 'for' => true ),
		'nav'      => array(),
		'option'   => array(
			'value'    => true,
			'selected' => true,
			'disabled' => true,
		),
		'select'   => array(
			'name'     => true,
			'required' => true,
			'disabled' => true,
			'form'     => true,
		),
		'summary'  => array(),
		'template' => array(),
		'time'     => array( 'datetime' => true ),
	);

	/**
	 * Allowed tags, built once per request.
	 *
	 * @var array<string, array<string, bool>>|null
	 */
	private static ?array $allowed = null;

	/**
	 * The tags and attributes Datelark's front-end markup may contain.
	 *
	 * @return array<string, array<string, bool>>
	 */
	public static function allowed(): array {
		if ( null === self::$allowed ) {
			$tags = wp_kses_allowed_html( 'post' );
			foreach ( self::EXTRA_TAGS as $tag => $attributes ) {
				$tags[ $tag ] = array_merge( (array) ( $tags[ $tag ] ?? array() ), $attributes );
			}
			foreach ( $tags as $tag => $attributes ) {
				$tags[ $tag ] = array_merge( is_array( $attributes ) ? $attributes : array(), self::GLOBAL_ATTRIBUTES );
			}
			/**
			 * Filters the tags and attributes allowed in Datelark's block
			 * output, for add-ons that add their own markup to it.
			 *
			 * @param array<string, array<string, bool>> $tags Allowed tags.
			 */
			$filtered      = apply_filters( 'datelark_allowed_html', $tags );
			self::$allowed = is_array( $filtered ) ? $filtered : $tags;
		}
		return self::$allowed;
	}

	/**
	 * Escapes built HTML for printing.
	 *
	 * @param string $html HTML built by Datelark.
	 */
	public static function kses( string $html ): string {
		return wp_kses( $html, self::allowed() );
	}

	/**
	 * Prints built HTML, escaped.
	 *
	 * @param string $html HTML built by Datelark.
	 */
	public static function out( string $html ): void {
		echo wp_kses( $html, self::allowed() );
	}
}
