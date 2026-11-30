<?php
/**
 * Root Entry Point for Laragon / Apache
 * PT Aneka Mitra Sejahtera - Sistem Rantai Distribusi & Dokumen Terpadu
 */

// If compiled production frontend exists in dist/, serve it with correct asset paths
if (file_exists(__DIR__ . '/dist/index.html')) {
    $html = file_get_contents(__DIR__ . '/dist/index.html');
    
    // Fix asset paths: ./assets/ and ./logo-ams.svg need to point to dist/ subfolder
    // This works for both:
    //   - Pretty URL: http://project-name.test/ (doc root = project folder)
    //   - Subfolder:  http://localhost/project-name/ (doc root = www/)
    $html = str_replace('href="./logo-ams.svg"', 'href="dist/logo-ams.svg"', $html);
    $html = str_replace('href="./assets/', 'href="dist/assets/', $html);
    $html = str_replace('src="./assets/', 'src="dist/assets/', $html);
    $html = str_replace("href='./assets/", "href='dist/assets/", $html);
    $html = str_replace("src='./assets/", "src='dist/assets/", $html);
    echo $html;
    exit();
}

// Otherwise, check database connection and display a clean Laragon Quick Start Dashboard
require_once __DIR__ . '/api/config/database.php';
$dbObj = new Database();
$db = $dbObj->getConnection();
$dbConnected = ($db !== null);
$dbName = $dbObj->getDbName();
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PT Aneka Mitra Sejahtera - Laragon Server</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
            background: #0f172a;
            color: #f8fafc;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
        }
        .container {
            max-width: 680px;
            width: 100%;
            background: #1e293b;
            border: 1px solid #334155;
            border-radius: 24px;
            padding: 32px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }
        .header {
            display: flex;
            align-items: center;
            gap: 16px;
            margin-bottom: 24px;
            padding-bottom: 20px;
            border-bottom: 1px solid #334155;
        }
        .logo-box {
            width: 54px;
            height: 54px;
            background: #2563eb;
            color: white;
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 800;
            font-size: 20px;
            box-shadow: 0 10px 15px -3px rgba(37, 99, 235, 0.3);
        }
        .badge {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 4px 12px;
            border-radius: 9999px;
            font-size: 11px;
            font-weight: 700;
            margin-top: 4px;
        }
        .badge-success { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
        .badge-warning { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }
        .card {
            background: #0f172a;
            border: 1px solid #334155;
            border-radius: 16px;
            padding: 20px;
            margin-bottom: 20px;
        }
        .card-title {
            font-size: 13px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: #94a3b8;
            margin-bottom: 12px;
        }
        .step {
            display: flex;
            gap: 12px;
            margin-bottom: 14px;
            font-size: 13px;
            line-height: 1.5;
        }
        .step:last-child { margin-bottom: 0; }
        .step-num {
            width: 24px;
            height: 24px;
            background: #2563eb;
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 800;
            flex-shrink: 0;
        }
        code {
            background: #1e293b;
            color: #38bdf8;
            padding: 2px 6px;
            border-radius: 6px;
            font-family: Consolas, monospace;
            font-size: 12px;
        }
        .btn-group {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 16px;
        }
        .btn {
            padding: 10px 18px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 700;
            text-decoration: none;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        .btn-primary {
            background: #2563eb;
            color: white;
        }
        .btn-primary:hover { background: #1d4ed8; }
        .btn-secondary {
            background: #334155;
            color: #f8fafc;
        }
        .btn-secondary:hover { background: #475569; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo-box">AMS</div>
            <div>
                <h1 style="font-size: 18px; font-weight: 800;">PT Aneka Mitra Sejahtera</h1>
                <p style="font-size: 12px; color: #94a3b8;">Backend REST API & Database Server (Laragon / Apache)</p>
                <?php if ($dbConnected): ?>
                    <span class="badge badge-success">● Database MySQL Terhubung (<?= htmlspecialchars($dbName) ?>)</span>
                <?php else: ?>
                    <span class="badge badge-warning">▲ MySQL Belum Konek (Buka Laragon & Start MySQL)</span>
                <?php endif; ?>
            </div>
        </div>

        <div class="card">
            <div class="card-title">💡 Cara Menjalankan Aplikasi di Laragon</div>
            <div class="step">
                <div class="step-num">1</div>
                <div>
                    <strong>Rename Nama Folder (Sangat Disarankan):</strong><br>
                    Ubah nama folder di <code>C:\laragon\www\</code> menjadi <code>ams</code> agar tidak ada karakter <code>&</code> atau <code>---</code>.<br>
                    URL Anda akan menjadi: <code>http://localhost/ams</code>
                </div>
            </div>
            <div class="step">
                <div class="step-num">2</div>
                <div>
                    <strong>Import Database MySQL:</strong><br>
                    Buka <a href="http://localhost/phpmyadmin" target="_blank" style="color: #60a5fa;">phpMyAdmin</a>, lalu import file <code>database.sql</code> ke database <code>ams_db</code>.
                </div>
            </div>
            <div class="step">
                <div class="step-num">3</div>
                <div>
                    <strong>Compile / Build Frontend (Sekali Saja):</strong><br>
                    Buka terminal di folder proyek dan jalankan:
                    <div style="margin-top: 6px; background: #000; padding: 10px; border-radius: 8px;">
                        <code style="color: #4ade80;">npm install</code><br>
                        <code style="color: #4ade80;">npm run build</code>
                    </div>
                    Setelah di-build, halaman ini akan <strong>otomatis langsung membuka UI Aplikasi ERP Lengkap</strong>!
                </div>
            </div>
        </div>

        <div class="card">
            <div class="card-title">🔌 Uji Coba Endpoint REST API PHP</div>
            <div style="font-size: 12px; color: #94a3b8; line-height: 1.6;">
                Semua endpoint backend PHP di folder <code>api/</code> sudah aktif dan siap melayani request data:
            </div>
            <div class="btn-group">
                <a href="api/index.php" target="_blank" class="btn btn-secondary">Dokumentasi API (/api)</a>
                <a href="api/test_connection.php" target="_blank" class="btn btn-primary">Test Koneksi MySQL</a>
                <a href="api/products.php" target="_blank" class="btn btn-secondary">Data Produk (JSON)</a>
                <a href="api/sync.php" target="_blank" class="btn btn-secondary">Full Data Sync (JSON)</a>
            </div>
        </div>

        <p style="text-align: center; font-size: 11px; color: #64748b;">
            PT Aneka Mitra Sejahtera &bull; Sistem Rantai Distribusi & Dokumen Terpadu v1.0
        </p>
    </div>
</body>
</html>
