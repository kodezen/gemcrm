<?php
namespace GemCrm\Classes;
use GemCrm\Exceptions\GemCrmException;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
class EmailSender {
    protected string $from;
    protected string $to;
    protected string $from_name;
    protected ?string $reply_to = null;
    protected ?string $reply_to_name = null;
    protected string $subject;
    protected string $pre_header;
    protected string $body;
    protected string $type = 'text/html';
    protected array $vars = [];

    public function __construct( string $subject, string $body, ?string $pre_header = null ) {
		global $gemcrm_settings;
        $this->subject = $subject;
        $this->body = $body;
        $this->pre_header = $pre_header;
        $this->from = ( $gemcrm_settings->email->from->email ?? '' ) ?: get_option( 'admin_email' );
        $this->from_name =  ( $gemcrm_settings->email->from->name ?? '' ) ?: get_bloginfo( 'name' );
        $this->reply_to = $gemcrm_settings->email->reply->email ?? null;
        $this->reply_to_name =  $gemcrm_settings->email->reply->name ?? null;
    }
    
	public function from( ?string $from = null, ?string $name = null ) : self {
        $this->from = empty( $from ) ? $this->from : $from;
        $this->from_name = empty( $from_name ) ? $this->from_name : $from_name;
		return $this;
	}

	public function reply_to( ?string $reply_to = null, ?string $name = null ) : self {
        $this->reply_to = empty( $reply_to ) ? $this->reply_to : $reply_to;
        $this->reply_to_name = empty( $name ) ? $this->reply_to_name : $name;
		return $this;
	}

	public function to( string $to ) : self {
        $this->to = $to;
		return $this;
	}

	public function set_vars( array $vars ) : self {
		$this->vars = $vars;
		return $this;
	}

	public function send() : bool {
        if ( empty( $this->to ) )
            throw new GemCrmException( esc_html__( 'To email is not provided.', 'gemcrm' ), 400 );
		add_filter( 'wp_mail_content_type', [ $this, 'set_content_type' ] );

		$headers = [
			"Content-Type: {$this->type}; charset=UTF-8",
			"From: {$this->from_name} <{$this->from}>",
		];

		if ( ! empty( $this->reply_to ) ) {
			$headers[] = empty( $this->reply_to_name ) 
				? "Reply-To: {$this->reply_to}"
				: "Reply-To: {$this->reply_to_name} <{$this->reply_to}>";
		}

		$is_sent = wp_mail(
			$this->to, 
			$this->subject(), 
			$this->message(), 
			$headers
		);
		remove_filter( 'wp_mail_content_type', [ $this, 'set_content_type' ] );
		return $is_sent;
	}

	public function set_content_type() : string {
		return $this->type;
	}
    
	public function as_plain() : self {
		$this->type = 'text/plain';
		return $this;
	}

	public function as_html() : self {
		$this->type = 'text/html';
		return $this;
	}

	protected function vars() : array {
		return $this->vars;
	}

	protected function subject() : string {
		$subject = $this->subject;
		$tmpvars = apply_filters( 
			"gemcrm/email/subject/vars", 
			$this->vars()
		);
		foreach ( $tmpvars as $search => $replace ) {
			$subject = str_replace( "{{" . $search . "}}", strval( $replace ), $subject );
		}
		
		return $subject;
	}

	protected function template() : string {
		$template = $this->body;
		$tmpvars = apply_filters( 
			"gemcrm/email/template/vars", 
			$this->vars()
		);
		foreach ( $tmpvars as $search => $replace ) {
			$template = str_replace( "{{" . $search . "}}", strval( $replace ), $template );
		}
		
		return $template;
	}


	protected function message() : string {
		ob_start();
		require GEMCRM_TEMPLATES_DIR_PATH . 'email/' . 
            explode( '/', $this->type )[1] . '/' . 'main.php';
		return ob_get_clean();
	}
}
