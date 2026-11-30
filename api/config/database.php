<?php
/**
 * Database Connection Handler (PDO MySQL)
 * PT Aneka Mitra Sejahtera - Sistem Rantai Distribusi & Dokumen Terpadu
 * 
 * Default config: localhost, ams_db, user: root, pass: (empty)
 * Compatible with XAMPP, Laragon, MAMP, and native MySQL.
 */

class Database {
    private $host = "localhost";
    private $db_name = "ams_db";
    private $username = "root";
    private $password = "";
    private $port = "3306";
    public $conn;

    public function __construct() {
        // Allow overriding via environment variables if set
        $this->host = getenv('DB_HOST') ?: $this->host;
        $this->db_name = getenv('DB_DATABASE') ?: $this->db_name;
        $this->username = getenv('DB_USERNAME') ?: $this->username;
        $this->password = getenv('DB_PASSWORD') !== false ? getenv('DB_PASSWORD') : $this->password;
        $this->port = getenv('DB_PORT') ?: $this->port;
    }

    public function getConnection() {
        $this->conn = null;

        try {
            // First try connecting to the database directly
            $dsn = "mysql:host=" . $this->host . ";port=" . $this->port . ";dbname=" . $this->db_name . ";charset=utf8mb4";
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ];
            
            $this->conn = new PDO($dsn, $this->username, $this->password, $options);
        } catch (PDOException $exception) {
            // If database does not exist, attempt to create it
            if ($exception->getCode() == 1049) {
                try {
                    $rootDsn = "mysql:host=" . $this->host . ";port=" . $this->port . ";charset=utf8mb4";
                    $rootConn = new PDO($rootDsn, $this->username, $this->password);
                    $rootConn->exec("CREATE DATABASE IF NOT EXISTS `" . $this->db_name . "` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                    
                    // Reconnect to newly created database
                    $this->conn = new PDO($dsn, $this->username, $this->password, $options);
                } catch (PDOException $e2) {
                    return null;
                }
            } else {
                return null;
            }
        }

        return $this->conn;
    }

    public function getDbName() {
        return $this->db_name;
    }

    public function getHost() {
        return $this->host;
    }
}
