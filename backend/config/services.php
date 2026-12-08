<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'anthropic' => [
        'api_key' => env('ANTHROPIC_API_KEY'),
        'base_url' => env('ANTHROPIC_BASE_URL', 'https://api.anthropic.com'),
        'version' => env('ANTHROPIC_VERSION', '2023-06-01'),
    ],

    /*
    | Penilai jawaban teks sales berbasis AI.
    | mode: 'shadow' = AI hanya mencatat hasil, keputusan tetap dari aturan lama.
    |       'active' = skor AI menentukan approved/rejected (di bawah reject_below ditolak).
    */
    'ai_evaluator' => [
        'enabled' => (bool) env('AI_EVALUATOR_ENABLED', false),
        'mode' => env('AI_EVALUATOR_MODE', 'shadow'),
        'model' => env('AI_EVALUATOR_MODEL', 'claude-haiku-5-5'),
        'timeout' => (int) env('AI_EVALUATOR_TIMEOUT', 8),
        'max_tokens' => 400,
        'max_chars' => 2000,
        'reject_below' => 40,
        // Kosongkan (null) agar parameter tidak dikirim; isi mis. 0 untuk hasil lebih konsisten.
        'temperature' => env('AI_EVALUATOR_TEMPERATURE'),
    ],

];
