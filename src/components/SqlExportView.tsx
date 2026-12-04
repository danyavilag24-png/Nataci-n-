import React, { useState } from 'react';
import { Swimmer } from '../types/swimControl';
import { generateSwimControlSql } from '../utils/sqlExporter';
import { 
  Database, 
  Download, 
  Copy, 
  Check, 
  Server, 
  Code, 
  Terminal, 
  FileCode,
  ShieldCheck
} from 'lucide-react';

interface SqlExportViewProps {
  swimmers: Swimmer[];
}

export const SqlExportView: React.FC<SqlExportViewProps> = ({ swimmers }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'sql' | 'xampp' | 'php' | 'laravel'>('sql');

  const fullSqlContent = React.useMemo(() => {
    return generateSwimControlSql(swimmers);
  }, [swimmers]);

  const handleCopy = () => {
    navigator.clipboard.writeText(fullSqlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadSql = () => {
    const blob = new Blob([fullSqlContent], { type: 'text/sql;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'swimcontrol.sql');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-cyan-950 via-slate-900 to-slate-900 border border-cyan-800/60 rounded-2xl p-6 shadow-xl text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-600 flex items-center justify-center shadow-lg shadow-cyan-600/40">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-wide text-cyan-300">
                  BASE DE DATOS SWIMCONTROL & BACKEND PHP/LARAVEL
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-950 text-cyan-200 border border-cyan-700">
                  MYSQL 8.0+ / XAMPP
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Script SQL autónomo con 76 participantes (51 competidores, 25 profesores), tablas de series, cronos, contraseñas seguras y guía de instalación.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-cyan-400" />}
              {copied ? '¡Copiado!' : 'Copiar SQL'}
            </button>
            <button
              onClick={handleDownloadSql}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 font-bold text-xs text-white shadow-lg shadow-cyan-600/30 transition cursor-pointer"
            >
              <Download className="w-4 h-4" /> Descargar swimcontrol.sql
            </button>
          </div>
        </div>
      </div>

      {/* Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2 text-xs">
        <button
          onClick={() => setActiveTab('sql')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
            activeTab === 'sql' ? 'bg-cyan-600 text-white shadow-sm' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Database className="w-4 h-4" /> Script Completo swimcontrol.sql
        </button>
        <button
          onClick={() => setActiveTab('xampp')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
            activeTab === 'xampp' ? 'bg-cyan-600 text-white shadow-sm' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Server className="w-4 h-4" /> Instrucciones XAMPP / Apache
        </button>
        <button
          onClick={() => setActiveTab('php')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
            activeTab === 'php' ? 'bg-cyan-600 text-white shadow-sm' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <FileCode className="w-4 h-4" /> Controladores PHP PDO
        </button>
        <button
          onClick={() => setActiveTab('laravel')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
            activeTab === 'laravel' ? 'bg-cyan-600 text-white shadow-sm' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Code className="w-4 h-4" /> Arquitectura Laravel
        </button>
      </div>

      {/* Tab 1: SQL Code Viewer */}
      {activeTab === 'sql' && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono font-bold text-cyan-400">swimcontrol.sql ({swimmers.length} participantes precargados)</span>
            <span>Codificación: utf8mb4_unicode_ci</span>
          </div>
          <pre className="p-4 text-xs font-mono text-emerald-400 max-h-[550px] overflow-y-auto overflow-x-auto leading-relaxed select-all">
            {fullSqlContent}
          </pre>
        </div>
      )}

      {/* Tab 2: XAMPP Instructions */}
      {activeTab === 'xampp' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-5 text-xs sm:text-sm text-slate-300">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-cyan-400" />
            Guía de Instalación Rápida con XAMPP / Apache / MySQL
          </h3>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-800 border border-slate-700 space-y-2">
              <span className="font-bold text-cyan-300 block">Paso 1: Iniciar XAMPP</span>
              <p className="text-slate-300">
                Abre el panel de control de XAMPP y presiona <strong className="text-white">Start</strong> en los módulos de <strong className="text-emerald-400">Apache</strong> y <strong className="text-emerald-400">MySQL</strong>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-800 border border-slate-700 space-y-2">
              <span className="font-bold text-cyan-300 block">Paso 2: Importar la Base de Datos Única</span>
              <p className="text-slate-300">
                Ingresa en tu navegador a <code className="text-amber-300 bg-slate-900 px-1.5 py-0.5 rounded">http://localhost/phpmyadmin</code>.
              </p>
              <ul className="list-disc list-inside text-slate-400 space-y-1">
                <li>Ve a la pestaña <strong className="text-white">Importar</strong>.</li>
                <li>Selecciona el archivo descargado <strong className="text-cyan-300">swimcontrol.sql</strong>.</li>
                <li>Presiona <strong className="text-white">Continuar</strong>. Se creará automáticamente la base de datos <strong className="text-white">swimcontrol</strong> con las 11 tablas y los 76 participantes.</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-800 border border-slate-700 space-y-2">
              <span className="font-bold text-cyan-300 block">Paso 3: Credenciales de Acceso Oficiales</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                  <span className="text-[11px] font-bold text-slate-400 block">Usuarios de Mesa y Cabina:</span>
                  <p className="font-mono text-white mt-1">admin • oficina • microfono</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                  <span className="text-[11px] font-bold text-slate-400 block">Usuarios de Cronometristas:</span>
                  <p className="font-mono text-white mt-1">crono1, crono2, crono3, crono4, crono5, crono6</p>
                </div>
              </div>
              <p className="text-xs text-amber-300 pt-2 font-semibold">
                Contraseña inicial para todos los usuarios: <span className="font-mono font-bold text-white bg-slate-950 px-2 py-0.5 rounded">Natacion2026!</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: PHP PDO Code Reference */}
      {activeTab === 'php' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4 text-xs sm:text-sm text-slate-300">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <FileCode className="w-5 h-5 text-cyan-400" />
            Controlador PHP con PDO y Consultas Preparadas
          </h3>
          <p className="text-slate-400 text-xs">
            Ejemplo de <code className="text-cyan-300">conexion.php</code> y <code className="text-cyan-300">captura_tiempo.php</code> utilizando PDO con sentencias preparadas y hash de contraseñas:
          </p>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto leading-relaxed">
{`<?php
// conexion.php - Conexión PDO Segura a MySQL
$host = 'localhost';
$db   = 'swimcontrol';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    throw new \PDOException($e->getMessage(), (int)$e->getCode());
}

// Login con password_verify()
function loginUsuario($pdo, $username, $password) {
    $stmt = $pdo->prepare('SELECT * FROM usuarios WHERE username = :u LIMIT 1');
    $stmt->execute(['u' => $username]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password_hash'])) {
        return $user; // Autenticación exitosa
    }
    return false;
}

// Guardar resultado de cronometrista con sentencia preparada
function guardarTiempoOficial($pdo, $gitId, $carril, $tiempo, $esNS) {
    $stmt = $pdo->prepare('
        INSERT INTO resultados_oficiales (git_id, carril, tiempo_oficial, es_ns)
        VALUES (:git, :carril, :tiempo, :ns)
        ON DUPLICATE KEY UPDATE tiempo_oficial = :tiempo, es_ns = :ns, updated_at = NOW()
    ');
    return $stmt->execute([
        'git' => $gitId,
        'carril' => $carril,
        'tiempo' => $tiempo,
        'ns' => $esNS ? 1 : 0
    ]);
}`}
          </pre>
        </div>
      )}

      {/* Tab 4: Laravel Architecture */}
      {activeTab === 'laravel' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4 text-xs sm:text-sm text-slate-300">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Code className="w-5 h-5 text-cyan-400" />
            Migraciones y Modelos de Laravel para SwimControl
          </h3>
          <p className="text-slate-400 text-xs">
            Si deseas estructurar SwimControl en Laravel 11/12, aquí tienes la migración y el controlador Eloquent:
          </p>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-purple-300 overflow-x-auto leading-relaxed">
{`// database/migrations/2026_11_14_000001_create_swimcontrol_tables.php
use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('participantes', function (Blueprint $table) {
            $table->id();
            $table->string('codigo')->unique();
            $table->string('nombre');
            $table->string('apellidos');
            $table->unsignedTinyInteger('edad');
            $table->enum('sexo', ['mujer', 'hombre']);
            $table->enum('tipo', ['competidor', 'profesor'])->default('competidor');
            $table->string('notas')->nullable();
            $table->timestamps();
        });

        Schema::create('tiempos_oficiales', function (Blueprint $table) {
            $table->id();
            $table->string('git_id');
            $table->unsignedTinyInteger('carril');
            $table->foreignId('participante_id')->constrained('participantes')->cascadeOnDelete();
            $table->string('tiempo_oficial', 10)->nullable();
            $table->boolean('es_ns')->default(false);
            $table->timestamps();
        });
    }
};`}
          </pre>
        </div>
      )}
    </div>
  );
};
