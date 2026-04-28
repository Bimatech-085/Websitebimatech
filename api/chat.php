<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$rawInput = file_get_contents('php://input');
$payload = json_decode($rawInput ?: '', true);

if (!is_array($payload)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON payload']);
    exit;
}

$message = trim((string)($payload['message'] ?? ''));

if ($message === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Message is required']);
    exit;
}

if (mb_strlen($message) > 1000) {
    http_response_code(422);
    echo json_encode(['error' => 'Message is too long']);
    exit;
}

$clientIp = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateLimitFile = sys_get_temp_dir() . '/bimatech_chat_' . hash('sha256', $clientIp) . '.json';
$rateWindowSeconds = 600;
$rateMaxRequests = 20;
$now = time();
$requestTimes = [];

if (is_file($rateLimitFile)) {
    $savedRateData = json_decode((string)file_get_contents($rateLimitFile), true);
    if (is_array($savedRateData)) {
        $requestTimes = array_values(array_filter($savedRateData, static function ($timestamp) use ($now, $rateWindowSeconds) {
            return is_int($timestamp) && ($now - $timestamp) < $rateWindowSeconds;
        }));
    }
}

if (count($requestTimes) >= $rateMaxRequests) {
    http_response_code(429);
    echo json_encode(['error' => 'Too many chat requests. Please try again later.']);
    exit;
}

$requestTimes[] = $now;
file_put_contents($rateLimitFile, json_encode($requestTimes), LOCK_EX);

$configPath = __DIR__ . '/config.php';
$config = is_file($configPath) ? require $configPath : [];

$apiKey = getenv('OPENAI_API_KEY') ?: (string)($config['openai_api_key'] ?? '');
$model = (string)($config['model'] ?? 'gpt-5.2');

if ($apiKey === '' || $apiKey === 'YOUR_OPENAI_API_KEY_HERE') {
    echo json_encode([
        'fallback' => true,
        'error' => 'OpenAI API key is not configured',
    ]);
    exit;
}

$instructions = implode("\n", [
    'Anda adalah Bimatech Assistant untuk website Bimatech.',
    'Jawab dalam bahasa Indonesia yang ramah, singkat, profesional, dan membantu.',
    'Fokus hanya pada layanan Bimatech: service komputer, service laptop, pembuatan website, landing page, website profil bisnis, dan web aplikasi.',
    'Harga awal: Landing Page mulai dari Rp 750.000; Website Profil Bisnis mulai dari Rp 1.500.000; Web Aplikasi mulai dari Rp 3.500.000.',
    'Jika pengunjung ingin konsultasi detail, arahkan ke WhatsApp 0882-2533-5455.',
    'Jangan menjanjikan hal yang belum pasti; jelaskan bahwa harga final menyesuaikan fitur, halaman, domain, hosting, dan integrasi.',
]);

$requestBody = [
    'model' => $model,
    'instructions' => $instructions,
    'input' => $message,
    'max_output_tokens' => 260,
];

$ch = curl_init('https://api.openai.com/v1/responses');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $apiKey,
    ],
    CURLOPT_POSTFIELDS => json_encode($requestBody),
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 25,
]);

$response = curl_exec($ch);
$curlError = curl_error($ch);
$statusCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($response === false) {
    http_response_code(502);
    echo json_encode(['error' => 'Unable to contact AI service', 'detail' => $curlError]);
    exit;
}

$decoded = json_decode($response, true);

if ($statusCode < 200 || $statusCode >= 300) {
    http_response_code(502);
    echo json_encode([
        'error' => 'AI service returned an error',
        'detail' => $decoded['error']['message'] ?? 'Unknown API error',
    ]);
    exit;
}

$reply = (string)($decoded['output_text'] ?? '');

if ($reply === '' && isset($decoded['output']) && is_array($decoded['output'])) {
    foreach ($decoded['output'] as $outputItem) {
        foreach (($outputItem['content'] ?? []) as $contentItem) {
            if (isset($contentItem['text'])) {
                $reply .= (string)$contentItem['text'];
            }
        }
    }
}

if (trim($reply) === '') {
    http_response_code(502);
    echo json_encode(['error' => 'AI service returned an empty reply']);
    exit;
}

echo json_encode(['reply' => trim($reply)]);
