<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';

// Parâmetros de filtro
$page = max(1, (int)($_GET['page'] ?? 1));
$perPage = 20;
$offset = ($page - 1) * $perPage;

$q = trim((string)($_GET['q'] ?? ''));
$area = (string)($_GET['area'] ?? '');
$status = (string)($_GET['status'] ?? '');

$pdo = getPdo();

// Verifica se as colunas opcionais existem, para evitar erro 500 em hospedagens sem migração aplicada
$hasVisualizadoEm = false;
$hasVisualizadoPor = false;
try {
    $hasVisualizadoEm = (bool)$pdo->query("SHOW COLUMNS FROM candidaturas LIKE 'visualizado_em'")->fetch();
    $hasVisualizadoPor = (bool)$pdo->query("SHOW COLUMNS FROM candidaturas LIKE 'visualizado_por'")->fetch();
} catch (Throwable $e) {
    $hasVisualizadoEm = false; $hasVisualizadoPor = false;
}

$where = [];
$params = [];
if ($q !== '') {
    $where[] = '(nome LIKE :q OR telefone LIKE :q)';
    $params[':q'] = '%' . $q . '%';
}
if ($area !== '') {
    $where[] = 'area = :area';
    $params[':area'] = $area;
}
if ($status !== '') {
    $where[] = 'status = :status';
    $params[':status'] = $status;
}
$whereSql = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

$total = (int)$pdo->prepare("SELECT COUNT(*) FROM candidaturas $whereSql")
    ->execute($params) ?: 0;
$countStmt = $pdo->prepare("SELECT COUNT(*) AS c FROM candidaturas $whereSql");
$countStmt->execute($params);
$total = (int)$countStmt->fetchColumn();

$selectFields = "id, nome, telefone, area, curriculo_nome, curriculo_tamanho_bytes, status,";
$selectFields .= $hasVisualizadoEm ? " visualizado_em," : " NULL AS visualizado_em,";
$selectFields .= $hasVisualizadoPor ? " COALESCE(visualizado_por,'') AS visualizado_por," : " '' AS visualizado_por,";
$selectFields .= " created_at";

$stmt = $pdo->prepare(
    "SELECT $selectFields
     FROM candidaturas $whereSql
     ORDER BY created_at DESC
     LIMIT :limit OFFSET :offset"
);
foreach ($params as $k => $v) { $stmt->bindValue($k, $v); }
$stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
$stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();
$rows = $stmt->fetchAll();

$areas = ['fisioterapia','ortopedia','osteopatia','psicologia','odontologia','nutricao','quiropraxia','podoposturologia','recepcao','administrativo','outro'];
$statuses = ['recebido','em_triagem','contatado','descartado'];
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Visualizar Currículos - Osteo&Fit</title>
    <link rel="stylesheet" href="styles.css">
    <link rel="stylesheet" href="https://cdn.datatables.net/1.13.7/css/jquery.dataTables.min.css">
    <style>
        * { box-sizing: border-box; }
        body { background: #f5f7fa; min-height: 100vh; padding: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif; margin: 0; }
        .cv-container { max-width: 100%; margin: 0 auto; }
        .cv-header { background: #fff; padding: 24px 30px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); margin-bottom: 20px; }
        .cv-header h1 { margin: 0 0 8px; color: #2d3748; font-size: 28px; font-weight: 600; display: flex; align-items: center; gap: 12px; }
        .cv-header p { margin: 0; color: #718096; font-size: 15px; }
        .cv-card { background: #fff; padding: 24px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); overflow-x: auto; }
        .cv-filters { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }
        .cv-filters select { padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14px; color: #2d3748; background: #fff; transition: all 0.2s; cursor: pointer; }
        .cv-filters select:hover { border-color: #cbd5e0; }
        .cv-filters select:focus { outline: none; border-color: #6b5b95; box-shadow: 0 0 0 3px rgba(107,91,149,0.1); }
        .cv-filters a { display: inline-flex; align-items: center; padding: 10px 16px; background: #edf2f7; color: #4a5568; text-decoration: none; border-radius: 8px; font-weight: 500; font-size: 14px; transition: all 0.2s; }
        .cv-filters a:hover { background: #e2e8f0; }
        
        table.dataTable { width: 100% !important; border-collapse: collapse; }
        table.dataTable thead th { background: #f7fafc; color: #2d3748; padding: 14px 12px; font-weight: 600; text-align: left; border-bottom: 2px solid #e2e8f0; font-size: 13px; white-space: nowrap; }
        table.dataTable tbody tr { transition: background 0.15s; }
        table.dataTable tbody tr:hover { background: #f7fafc; }
        table.dataTable tbody td { padding: 12px; border-bottom: 1px solid #e2e8f0; color: #4a5568; font-size: 14px; vertical-align: middle; }
        
        .cv-actions a { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; background: #6b5b95; color: #fff; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 13px; transition: all 0.2s; white-space: nowrap; }
        .cv-actions a:hover { background: #5a4a7f; transform: translateY(-1px); box-shadow: 0 2px 8px rgba(107,91,149,0.3); }
        
        .badge { display: inline-block; padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; white-space: nowrap; }
        .badge.recebido { background: #e6f4ff; color: #0958d9; }
        .badge.em_triagem { background: #fff7e6; color: #d46b08; }
        .badge.contatado { background: #f0f9ff; color: #0284c7; }
        .badge.descartado { background: #fff1f0; color: #cf1322; }
        
        .dataTables_wrapper .dataTables_length { margin-bottom: 16px; }
        .dataTables_wrapper .dataTables_length select { padding: 6px 10px; border: 1px solid #e2e8f0; border-radius: 6px; margin: 0 6px; }
        .dataTables_wrapper .dataTables_filter { margin-bottom: 16px; }
        .dataTables_wrapper .dataTables_filter input { padding: 8px 12px; border: 1px solid #e2e8f0; border-radius: 6px; margin-left: 8px; width: 250px; }
        .dataTables_wrapper .dataTables_filter input:focus { outline: none; border-color: #6b5b95; box-shadow: 0 0 0 3px rgba(107,91,149,0.1); }
        .dataTables_wrapper .dataTables_info { padding-top: 16px; color: #718096; font-size: 14px; }
        .dataTables_wrapper .dataTables_paginate { padding-top: 16px; }
        .dataTables_wrapper .dataTables_paginate .paginate_button { padding: 6px 12px; margin: 0 2px; border: 1px solid #e2e8f0; border-radius: 6px; color: #4a5568 !important; background: #fff; transition: all 0.2s; }
        .dataTables_wrapper .dataTables_paginate .paginate_button:hover { background: #f7fafc !important; border-color: #cbd5e0 !important; }
        .dataTables_wrapper .dataTables_paginate .paginate_button.current { background: #6b5b95 !important; color: #fff !important; border-color: #6b5b95 !important; }
        .dataTables_wrapper .dataTables_paginate .paginate_button.disabled { opacity: 0.4; cursor: not-allowed; }
        
        @media (max-width: 768px) {
            body { padding: 10px; }
            .cv-header h1 { font-size: 22px; }
            .cv-header p { font-size: 14px; }
            .cv-card { padding: 16px; }
            .dataTables_wrapper .dataTables_filter input { width: 100%; margin-left: 0; margin-top: 8px; }
        }
    </style>
</head>
<body>
    <div class="cv-container">
        <div class="cv-header">
            <h1>📋 Currículos Recebidos</h1>
            <p>Gerencie as candidaturas recebidas através do site</p>
        </div>

        <div class="cv-card">
            <form class="cv-filters" method="get" action="">
                <select name="area" onchange="this.form.submit()">
                    <option value="">📂 Todas as áreas</option>
                    <?php foreach ($areas as $op): ?>
                        <option value="<?=$op?>" <?= $op === $area ? 'selected' : '' ?>><?=ucfirst($op)?></option>
                    <?php endforeach; ?>
                </select>
                <select name="status" onchange="this.form.submit()">
                    <option value="">🏷️ Todos status</option>
                    <?php foreach ($statuses as $st): ?>
                        <option value="<?=$st?>" <?= $st === $status ? 'selected' : '' ?>><?=str_replace('_',' ',ucfirst($st))?></option>
                    <?php endforeach; ?>
                </select>
                <?php if ($area || $status): ?>
                    <a href="visualizarcurriculos.php" style="padding: 12px 24px; background: #e0e0e0; color: #333; text-decoration: none; border-radius: 10px; font-weight: 600;">Limpar filtros</a>
                <?php endif; ?>
            </form>

            <table class="cv-table" id="curriculosTable">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nome</th>
                        <th>Telefone</th>
                        <th>Área</th>
                        <th>Arquivo</th>
                        <th>Status</th>
                        <?php if ($hasVisualizadoEm): ?><th>Visto?</th><?php endif; ?>
                        <?php if ($hasVisualizadoPor): ?><th>Visto por</th><?php endif; ?>
                        <?php if ($hasVisualizadoEm): ?><th>Visto em</th><?php endif; ?>
                        <th>Recebido em</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($rows as $r): ?>
                        <tr>
                            <td><?=$r['id']?></td>
                            <td><?=htmlspecialchars($r['nome'])?></td>
                            <td><?=htmlspecialchars($r['telefone'])?></td>
                            <td><?=ucfirst($r['area'])?></td>
                            <td><?=htmlspecialchars($r['curriculo_nome'])?> <small style="color:#999">(<?=number_format((int)$r['curriculo_tamanho_bytes']/1024, 0, ',', '.')?> KB)</small></td>
                            <td><span class="badge <?=$r['status']?>"><?=str_replace('_',' ',ucfirst($r['status']))?></span></td>
                            <?php if ($hasVisualizadoEm): ?><td><?= $r['visualizado_em'] ? 'SIM' : 'NÃO' ?></td><?php endif; ?>
                            <?php if ($hasVisualizadoPor): ?><td><?= htmlspecialchars($r['visualizado_por'] ?: '-') ?></td><?php endif; ?>
                            <?php if ($hasVisualizadoEm): ?><td><?= $r['visualizado_em'] ? date('d/m/Y H:i', strtotime($r['visualizado_em'])) : '-' ?></td><?php endif; ?>
                            <td><?=date('d/m/Y H:i', strtotime($r['created_at']))?></td>
                            <td class="cv-actions">
                                <a href="ver_curriculo.php?id=<?=$r['id']?>" target="_blank">👁️ Ver PDF</a>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    </div>

    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    <script src="https://cdn.datatables.net/1.13.7/js/jquery.dataTables.min.js"></script>
    <script>
        $(document).ready(function() {
            $('#curriculosTable').DataTable({
                language: {
                    processing: "Processando...",
                    search: "Buscar:",
                    lengthMenu: "Mostrar _MENU_ registros por página",
                    info: "Mostrando _START_ a _END_ de _TOTAL_ registros",
                    infoEmpty: "Mostrando 0 a 0 de 0 registros",
                    infoFiltered: "(filtrado de _MAX_ registros no total)",
                    loadingRecords: "Carregando...",
                    zeroRecords: "Nenhum registro encontrado",
                    emptyTable: "Nenhuma candidatura recebida ainda",
                    paginate: {
                        first: "Primeiro",
                        previous: "Anterior",
                        next: "Próximo",
                        last: "Último"
                    },
                    aria: {
                        sortAscending: ": ativar para ordenar a coluna em ordem crescente",
                        sortDescending: ": ativar para ordenar a coluna em ordem decrescente"
                    }
                },
                pageLength: 25,
                order: [[0, 'desc']]
            });
        });
    </script>
</body>
</html>

