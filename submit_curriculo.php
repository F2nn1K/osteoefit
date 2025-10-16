<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

// Somente POST multipart
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(405, ['ok' => false, 'error' => 'Método não permitido']);
}

// Verifica campos básicos
$nome = trim((string)($_POST['nome'] ?? ''));
$telefone = preg_replace('/\D+/', '', (string)($_POST['telefone'] ?? ''));
$area = (string)($_POST['area'] ?? '');

// Validações básicas
if (mb_strlen($nome) < 3 || mb_strlen($nome) > 100) {
    jsonResponse(400, ['ok' => false, 'error' => 'Nome inválido']);
}
if (!preg_match('/^[a-zA-Zà-úÀ-ÚçÇñÑ\s]+$/u', $nome)) {
    jsonResponse(400, ['ok' => false, 'error' => 'Nome contém caracteres inválidos']);
}
if (!preg_match('/^[0-9]{10,11}$/', $telefone)) {
    jsonResponse(400, ['ok' => false, 'error' => 'Telefone inválido']);
}

$areasValidas = ['fisioterapia','ortopedia','osteopatia','psicologia','odontologia','nutricao','quiropraxia','podoposturologia','recepcao','administrativo','outro'];
if (!in_array($area, $areasValidas, true)) {
    jsonResponse(400, ['ok' => false, 'error' => 'Área inválida']);
}

if (!isset($_FILES['curriculo']) || !is_uploaded_file($_FILES['curriculo']['tmp_name'])) {
    jsonResponse(400, ['ok' => false, 'error' => 'Arquivo não enviado']);
}

$file = $_FILES['curriculo'];
if ($file['error'] !== UPLOAD_ERR_OK) {
    jsonResponse(400, ['ok' => false, 'error' => 'Falha no upload']);
}

$origName = (string)$file['name'];
$size = (int)$file['size'];
$type = (string)($file['type'] ?? '');

// Limites e tipo
if ($size < PDF_MIN_BYTES || $size > PDF_MAX_BYTES) {
    jsonResponse(400, ['ok' => false, 'error' => 'Tamanho inválido (5KB a 2MB)']);
}
if ($type !== 'application/pdf') {
    jsonResponse(400, ['ok' => false, 'error' => 'Apenas PDF é aceito']);
}
if (!preg_match('/\.pdf$/i', $origName)) {
    jsonResponse(400, ['ok' => false, 'error' => 'Extensão inválida']);
}

// Verificação de assinatura PDF
$fh = fopen($file['tmp_name'], 'rb');
if ($fh === false) {
    jsonResponse(500, ['ok' => false, 'error' => 'Falha ao ler arquivo']);
}
$header = fread($fh, 5);
fclose($fh);
if ($header === false || substr($header, 0, 4) !== "%PDF") {
    jsonResponse(400, ['ok' => false, 'error' => 'Arquivo PDF inválido']);
}

// Sanitiza nome do arquivo
$sanitizedName = preg_replace('/[^a-zA-Z0-9._-]/', '_', $origName);
if (mb_strlen($sanitizedName) > 100) {
    $sanitizedName = mb_substr($sanitizedName, -100);
}

// Lê conteúdo e comprime com gzip para economizar espaço
$content = file_get_contents($file['tmp_name']);
if ($content === false) {
    jsonResponse(500, ['ok' => false, 'error' => 'Falha ao processar arquivo']);
}

$sha256 = hash('sha256', $content);
$tamanhoOriginal = strlen($content);
$compressed = gzencode($content, 6);
$isCompressed = 1;
if ($compressed === false) {
    // Se não conseguir comprimir (sem zlib, por exemplo), armazena sem compressão
    $compressed = $content;
    $isCompressed = 0;
}

try {
    $pdo = getPdo();
    $pdo->beginTransaction();

    // Insere metadados na tabela principal
    $stmt = $pdo->prepare(
        'INSERT INTO candidaturas (
            nome, telefone, area, curriculo_nome, curriculo_mime, curriculo_tamanho_bytes,
            curriculo_sha256, curriculo_url, ip, user_agent, status
        ) VALUES (
            :nome, :telefone, :area, :curriculo_nome, :curriculo_mime, :curriculo_tamanho_bytes,
            :curriculo_sha256, NULL, :ip, :user_agent, "recebido"
        )'
    );

    $stmt->execute([
        ':nome' => $nome,
        ':telefone' => $telefone,
        ':area' => $area,
        ':curriculo_nome' => $sanitizedName,
        ':curriculo_mime' => 'application/pdf',
        ':curriculo_tamanho_bytes' => $size,
        ':curriculo_sha256' => $sha256,
        ':ip' => getClientIp(),
        ':user_agent' => substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 255),
    ]);

    $candidaturaId = (int)$pdo->lastInsertId();

    // Insere o BLOB comprimido na tabela de arquivos
    $stmt2 = $pdo->prepare(
        'INSERT INTO candidaturas_arquivos (
            candidatura_id, pdf, mime, tamanho_bytes, compactado, tamanho_original, sha256
        ) VALUES (
            :candidatura_id, :pdf, :mime, :tamanho_bytes, :compactado, :tamanho_original, :sha256
        )'
    );

    $stmt2->bindValue(':candidatura_id', $candidaturaId, PDO::PARAM_INT);
    $stmt2->bindValue(':pdf', $compressed, PDO::PARAM_LOB);
    $stmt2->bindValue(':mime', 'application/pdf');
    $stmt2->bindValue(':tamanho_bytes', strlen($compressed), PDO::PARAM_INT);
    $stmt2->bindValue(':compactado', $isCompressed, PDO::PARAM_INT);
    $stmt2->bindValue(':tamanho_original', $tamanhoOriginal, PDO::PARAM_INT);
    $stmt2->bindValue(':sha256', $sha256);
    $stmt2->execute();

    $pdo->commit();

    jsonResponse(200, [
        'ok' => true,
        'id' => $candidaturaId,
        'mensagem' => 'Candidatura recebida com sucesso'
    ]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    jsonResponse(500, ['ok' => false, 'error' => 'Erro interno', 'detalhe' => $e->getMessage()]);
}


