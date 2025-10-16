<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';

$id = (int)($_GET['id'] ?? 0);
if ($id <= 0) {
    http_response_code(400);
    echo 'ID inválido';
    exit;
}

try {
    $pdo = getPdo();
    // Marca como visualizado (caso exista a coluna) e registra quem visualizou se disponível
    try {
        $upd = $pdo->prepare('UPDATE candidaturas SET visualizado_em = COALESCE(visualizado_em, NOW()) WHERE id = :id');
        $upd->execute([':id' => $id]);

        // Se existir a coluna visualizado_por, grava o nome passado (ou IP) apenas se ainda estiver vazio
        $checkPor = $pdo->query("SHOW COLUMNS FROM candidaturas LIKE 'visualizado_por'");
        if ($checkPor && $checkPor->fetch()) {
            $viewer = trim((string)($_GET['viewer'] ?? ''));
            // sanitiza nome do visualizador (opcional)
            if ($viewer !== '') {
                $viewer = preg_replace('/[^\p{L}0-9 ._-]+/u', '', $viewer);
                if (mb_strlen($viewer) > 80) { $viewer = mb_substr($viewer, 0, 80); }
            }
            if ($viewer === '') {
                $viewer = getClientIp() ?: 'desconhecido';
            }
            $updPor = $pdo->prepare('UPDATE candidaturas SET visualizado_por = COALESCE(NULLIF(visualizado_por, \'\'), :por) WHERE id = :id');
            $updPor->execute([':por' => $viewer, ':id' => $id]);
        }
    } catch (Throwable $ignore) {
        // se a coluna não existir, apenas segue
    }
    $stmt = $pdo->prepare('SELECT a.pdf, a.mime, a.compactado, a.tamanho_original
                             FROM candidaturas_arquivos a WHERE a.candidatura_id = :id');
    $stmt->bindValue(':id', $id, PDO::PARAM_INT);
    $stmt->execute();
    $row = $stmt->fetch();
    if (!$row) {
        http_response_code(404);
        echo 'Arquivo não encontrado';
        exit;
    }

    $data = $row['pdf'];
    // Se o driver retornar stream, converte para string
    if (is_resource($data)) {
        $data = stream_get_contents($data);
    }
    if ((int)$row['compactado'] === 1) {
        $decompressed = @gzdecode($data);
        if ($decompressed !== false) {
            $data = $decompressed;
        }
    }

    header('Content-Type: ' . ($row['mime'] ?: 'application/pdf'));
    header('Cache-Control: private, max-age=0, no-cache');
    header('Pragma: no-cache');
    header('Content-Disposition: inline');
    if (is_string($data)) {
        header('Content-Length: ' . strlen($data));
    }
    echo $data;
} catch (Throwable $e) {
    http_response_code(500);
    echo 'Erro interno';
}

