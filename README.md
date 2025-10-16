# Osteo&Fit

Site institucional e sistema de gestão de currículos para clínica multidisciplinar de saúde localizada em Boa Vista, Roraima.

## Funcionalidades

### Site Institucional
- Apresentação de serviços (fisioterapia, ortopedia, osteopatia, psicologia, odontologia, nutrição, quiropraxia, podoposturologia)
- Seção "Sobre" com histórico, missão, visão e valores
- Depoimentos em vídeo
- Formulário "Trabalhe Conosco" com upload de currículo em PDF
- Design responsivo e moderno

### Sistema de Gestão
- Listagem de candidaturas recebidas
- Filtros por área e status
- Busca e ordenação com DataTables
- Visualização de PDFs diretamente no navegador
- Rastreamento de visualizações (quem e quando)
- Compressão gzip dos arquivos para otimizar armazenamento

## Tecnologias

**Frontend:**
- HTML5, CSS3, JavaScript puro
- SweetAlert2 para alertas
- DataTables para gestão de tabelas

**Backend:**
- PHP 8+ com strict types
- MySQL/MariaDB
- PDO para conexão segura ao banco

## Instalação

1. Clone o repositório:
```bash
git clone https://github.com/F2nn1K/osteoefit.git
cd osteoefit
```

2. Configure o banco de dados:
```bash
cp config.example.php config.php
```

Edite `config.php` e preencha suas credenciais MySQL.

3. Execute os scripts SQL no banco:
```sql
-- Tabela principal
CREATE TABLE candidaturas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  telefone VARCHAR(11) NOT NULL,
  area ENUM('fisioterapia','ortopedia','osteopatia','psicologia','odontologia','nutricao','quiropraxia','podoposturologia','recepcao','administrativo','outro') NOT NULL,
  curriculo_nome VARCHAR(100) NOT NULL,
  curriculo_mime VARCHAR(50) NOT NULL DEFAULT 'application/pdf',
  curriculo_tamanho_bytes INT UNSIGNED NOT NULL,
  curriculo_sha256 CHAR(64) DEFAULT NULL,
  curriculo_url VARCHAR(255) DEFAULT NULL,
  ip VARCHAR(45) DEFAULT NULL,
  user_agent VARCHAR(255) DEFAULT NULL,
  status ENUM('recebido','em_triagem','contatado','descartado') NOT NULL DEFAULT 'recebido',
  visualizado_em DATETIME NULL DEFAULT NULL,
  visualizado_por VARCHAR(80) NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_area (area),
  INDEX idx_telefone (telefone),
  INDEX idx_visualizado_em (visualizado_em)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de arquivos (PDFs armazenados comprimidos)
CREATE TABLE candidaturas_arquivos (
  candidatura_id BIGINT UNSIGNED NOT NULL,
  pdf MEDIUMBLOB NOT NULL,
  mime VARCHAR(50) NOT NULL DEFAULT 'application/pdf',
  tamanho_bytes INT UNSIGNED NOT NULL,
  compactado TINYINT(1) NOT NULL DEFAULT 1,
  tamanho_original INT UNSIGNED DEFAULT NULL,
  sha256 CHAR(64) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (candidatura_id),
  INDEX idx_sha256 (sha256),
  CONSTRAINT fk_candidaturas_arquivos
    FOREIGN KEY (candidatura_id) REFERENCES candidaturas(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

4. Configure o `.htaccess` (já incluído) para rota amigável `/visualizarcurriculos`.

5. Acesse o site no navegador.

## Estrutura de Arquivos

```
osteoefit/
├── index.html              # Página principal
├── styles.css              # Estilos globais
├── script.js               # JavaScript do site
├── config.php              # Credenciais do banco (não versionado)
├── config.example.php      # Template de configuração
├── submit_curriculo.php    # Endpoint para receber currículos
├── visualizarcurriculos.php # Painel de gestão de candidaturas
├── ver_curriculo.php       # Exibe PDF do currículo
├── .htaccess               # Rotas amigáveis
├── logo/                   # Logotipo da clínica
├── imagens/                # Imagens do site
├── servicos/               # Ícones dos serviços
└── videos/                 # Depoimentos em vídeo
```

## Segurança

- Validação de upload (tipo, tamanho, assinatura do PDF)
- Sanitização de entradas (nome, telefone)
- Rate limiting no formulário
- PDO prepared statements
- Compressão gzip dos arquivos
- Hash SHA-256 para deduplicação

## Acesso ao Painel

Acesse `/visualizarcurriculos` para gerenciar as candidaturas recebidas.

## Licença

Propriedade de Osteo&Fit - Todos os direitos reservados.

