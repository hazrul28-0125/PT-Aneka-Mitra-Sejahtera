<?php
/**
 * Company Settings API
 * GET /api/company_settings.php
 * POST/PUT /api/company_settings.php
 */

require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/config/database.php';

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    sendResponse(500, null, 'Database connection failed');
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $db->query("SELECT * FROM company_settings LIMIT 1");
    $row = $stmt->fetch();

    if ($row) {
        $settings = [
            'namaPerusahaan' => $row['nama_perusahaan'],
            'namaSingkat' => $row['nama_singkat'],
            'tagline' => $row['tagline'],
            'alamat' => $row['alamat'],
            'kota' => $row['kota'],
            'kodePos' => $row['kode_pos'],
            'telepon' => $row['telepon'],
            'email' => $row['email'],
            'website' => $row['website'],
            'npwp' => $row['npwp'],
            'salesman' => $row['salesman'],
            'penandatanganInvoice' => $row['penandatangan_invoice'],
            'direktur' => $row['direktur'],
            'manajerOperasional' => $row['manajer_operasional'],
            'bagianGudang' => $row['bagian_gudang'],
            'ppnPersenDefault' => (float)$row['ppn_persen_default'],
            'logoUrl' => $row['logo_url'],
            'logoScale' => (int)$row['logo_scale'],
            'rekeningBank' => json_decode($row['rekening_bank_json'] ?: '[]', true)
        ];
        sendResponse(200, $settings, 'Company settings retrieved');
    } else {
        sendResponse(404, null, 'Company settings not found');
    }
} elseif ($method === 'POST' || $method === 'PUT') {
    $data = getJsonInput();

    if (empty($data)) {
        sendResponse(400, null, 'Invalid JSON input');
    }

    $rekeningJson = json_encode($data['rekeningBank'] ?? [], JSON_UNESCAPED_UNICODE);

    $sql = "UPDATE company_settings SET 
            nama_perusahaan = :nama_perusahaan,
            nama_singkat = :nama_singkat,
            tagline = :tagline,
            alamat = :alamat,
            kota = :kota,
            kode_pos = :kode_pos,
            telepon = :telepon,
            email = :email,
            website = :website,
            npwp = :npwp,
            salesman = :salesman,
            penandatangan_invoice = :penandatangan_invoice,
            direktur = :direktur,
            manajer_operasional = :manajer_operasional,
            bagian_gudang = :bagian_gudang,
            ppn_persen_default = :ppn_persen_default,
            logo_url = :logo_url,
            logo_scale = :logo_scale,
            rekening_bank_json = :rekening_bank_json
            WHERE id = 1";

    $stmt = $db->prepare($sql);
    $stmt->execute([
        ':nama_perusahaan' => $data['namaPerusahaan'] ?? 'PT ANEKA MITRA SEJAHTERA',
        ':nama_singkat' => $data['namaSingkat'] ?? 'AMS',
        ':tagline' => $data['tagline'] ?? '',
        ':alamat' => $data['alamat'] ?? '',
        ':kota' => $data['kota'] ?? '',
        ':kode_pos' => $data['kodePos'] ?? '',
        ':telepon' => $data['telepon'] ?? '',
        ':email' => $data['email'] ?? '',
        ':website' => $data['website'] ?? '',
        ':npwp' => $data['npwp'] ?? '',
        ':salesman' => $data['salesman'] ?? '',
        ':penandatangan_invoice' => $data['penandatanganInvoice'] ?? '',
        ':direktur' => $data['direktur'] ?? '',
        ':manajer_operasional' => $data['manajerOperasional'] ?? '',
        ':bagian_gudang' => $data['bagianGudang'] ?? '',
        ':ppn_persen_default' => $data['ppnPersenDefault'] ?? 11,
        ':logo_url' => $data['logoUrl'] ?? '/logo-ams.svg',
        ':logo_scale' => $data['logoScale'] ?? 100,
        ':rekening_bank_json' => $rekeningJson
    ]);

    sendResponse(200, $data, 'Pengaturan perusahaan berhasil diperbarui');
}
