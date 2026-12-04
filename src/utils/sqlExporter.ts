import { Swimmer } from '../types/swimControl';

export function generateSwimControlSql(swimmers: Swimmer[]): string {
  const sqlHeader = `-- ====================================================================
-- SISTEMA WEBSWIMCONTROL - BASE DE DATOS OFICIAL
-- Nombre de la base de datos única: swimcontrol
-- Estructura, restricciones, llaves foráneas y datos de demostración
-- 76 participantes (51 competidores, 25 profesores)
-- Generado para MySQL 8.0+ / MariaDB / XAMPP
-- ====================================================================

CREATE DATABASE IF NOT EXISTS \`swimcontrol\` 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE \`swimcontrol\`;

-- --------------------------------------------------------------------
-- 1. TABLA: usuarios (Administrador, Oficina Mayor, Micrófono, Cronos 1..6)
-- Contraseña inicial cifrada con password_hash('Natacion2026!', PASSWORD_BCRYPT)
-- Hash estándar de ejemplo: $2y$10$e0MYzXyjpJS7Pd0RVvHwHe9h9z01CqCg3VnK50UqQWl0oW65d6w7u
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS \`resultados_oficiales\`;
DROP TABLE IF EXISTS \`asistencia\`;
DROP TABLE IF EXISTS \`carriles_asignacion\`;
DROP TABLE IF EXISTS \`series_gits\`;
DROP TABLE IF EXISTS \`tiempos_inscripcion\`;
DROP TABLE IF EXISTS \`participantes\`;
DROP TABLE IF EXISTS \`estilos\`;
DROP TABLE IF EXISTS \`configuracion\`;
DROP TABLE IF EXISTS \`mantenimiento_ordenes\`;
DROP TABLE IF EXISTS \`mantenimiento_equipos\`;
DROP TABLE IF EXISTS \`taquilla_boletos\`;
DROP TABLE IF EXISTS \`recepcion_acreditaciones\`;
DROP TABLE IF EXISTS \`chequeo_alberca\`;
DROP TABLE IF EXISTS \`inventario\`;
DROP TABLE IF EXISTS \`usuarios\`;

CREATE TABLE \`usuarios\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`username\` VARCHAR(50) NOT NULL UNIQUE,
  \`nombre\` VARCHAR(100) NOT NULL,
  \`password_hash\` VARCHAR(255) NOT NULL,
  \`rol\` ENUM('admin', 'oficina', 'recepcion', 'mantenimiento', 'microfono', 'crono') NOT NULL,
  \`carril\` TINYINT NULL COMMENT '1 a 6 para cronos, NULL para otros',
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO \`usuarios\` (\`username\`, \`nombre\`, \`password_hash\`, \`rol\`, \`carril\`) VALUES
('admin', 'Administrador General', '$2y$10$uA90qI0Zq5Q5Vz.0X69z1.XGqV917kM3y2sW2/9J1m0kQo50eK2O6', 'admin', NULL),
('oficina', 'Oficina Mayor de Jueces', '$2y$10$uA90qI0Zq5Q5Vz.0X69z1.XGqV917kM3y2sW2/9J1m0kQo50eK2O6', 'oficina', NULL),
('recepcion', 'Recepción y Acreditaciones', '$2y$10$uA90qI0Zq5Q5Vz.0X69z1.XGqV917kM3y2sW2/9J1m0kQo50eK2O6', 'recepcion', NULL),
('mantenimiento', 'Jefatura de Mantenimiento Acuático', '$2y$10$uA90qI0Zq5Q5Vz.0X69z1.XGqV917kM3y2sW2/9J1m0kQo50eK2O6', 'mantenimiento', NULL),
('microfono', 'Locutor Oficial Micrófono', '$2y$10$uA90qI0Zq5Q5Vz.0X69z1.XGqV917kM3y2sW2/9J1m0kQo50eK2O6', 'microfono', NULL),
('crono1', 'Cronometrista Carril 1', '$2y$10$uA90qI0Zq5Q5Vz.0X69z1.XGqV917kM3y2sW2/9J1m0kQo50eK2O6', 'crono', 1),
('crono2', 'Cronometrista Carril 2', '$2y$10$uA90qI0Zq5Q5Vz.0X69z1.XGqV917kM3y2sW2/9J1m0kQo50eK2O6', 'crono', 2),
('crono3', 'Cronometrista Carril 3', '$2y$10$uA90qI0Zq5Q5Vz.0X69z1.XGqV917kM3y2sW2/9J1m0kQo50eK2O6', 'crono', 3),
('crono4', 'Cronometrista Carril 4', '$2y$10$uA90qI0Zq5Q5Vz.0X69z1.XGqV917kM3y2sW2/9J1m0kQo50eK2O6', 'crono', 4),
('crono5', 'Cronometrista Carril 5', '$2y$10$uA90qI0Zq5Q5Vz.0X69z1.XGqV917kM3y2sW2/9J1m0kQo50eK2O6', 'crono', 5),
('crono6', 'Cronometrista Carril 6', '$2y$10$uA90qI0Zq5Q5Vz.0X69z1.XGqV917kM3y2sW2/9J1m0kQo50eK2O6', 'crono', 6);

-- --------------------------------------------------------------------
-- 2. TABLA: estilos (Normales y Especiales)
-- --------------------------------------------------------------------
CREATE TABLE \`estilos\` (
  \`id\` VARCHAR(50) PRIMARY KEY,
  \`nombre\` VARCHAR(100) NOT NULL,
  \`es_especial\` TINYINT(1) DEFAULT 0,
  \`descripcion\` TEXT NULL
) ENGINE=InnoDB;

INSERT INTO \`estilos\` (\`id\`, \`nombre\`, \`es_especial\`, \`descripcion\`) VALUES
('crol', 'Crol', 0, 'Estilo libre crol'),
('dorso', 'Dorso', 0, 'Estilo espalda dorso'),
('pecho', 'Pecho', 0, 'Estilo braza pecho'),
('mariposa', 'Mariposa', 0, 'Estilo mariposa'),
('perrito', 'Perrito', 1, 'Estilo recreativo y formativo Día 1'),
('patada_crol', 'Patada Crol con Tabla', 1, 'Batido de piernas con tabla Día 1'),
('subacuatico', 'Nado Subacuático Destreza', 1, 'Prueba especial de desplazamiento hidrodinámico');

-- --------------------------------------------------------------------
-- 3. TABLA: participantes (Exactamente 76 nadadores: 51 competidores, 25 profesores)
-- Solo edad numérica, sin fecha de nacimiento.
-- --------------------------------------------------------------------
CREATE TABLE \`participantes\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`codigo\` VARCHAR(50) NOT NULL UNIQUE,
  \`nombre\` VARCHAR(80) NOT NULL,
  \`apellidos\` VARCHAR(80) NOT NULL,
  \`edad\` TINYINT NOT NULL,
  \`sexo\` ENUM('mujer', 'hombre') NOT NULL,
  \`tipo\` ENUM('competidor', 'profesor') NOT NULL DEFAULT 'competidor',
  \`notas\` VARCHAR(255) NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- --------------------------------------------------------------------
-- 4. TABLA: tiempos_inscripcion (Mascara 00:00.00)
-- --------------------------------------------------------------------
CREATE TABLE \`tiempos_inscripcion\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`participante_id\` INT NOT NULL,
  \`estilo_id\` VARCHAR(50) NOT NULL,
  \`tiempo\` VARCHAR(10) NOT NULL COMMENT 'Formato 00:00.00',
  \`tiempo_ms\` INT NOT NULL,
  FOREIGN KEY (\`participante_id\`) REFERENCES \`participantes\`(\`id\`) ON DELETE CASCADE,
  FOREIGN KEY (\`estilo_id\`) REFERENCES \`estilos\`(\`id\`) ON DELETE CASCADE,
  UNIQUE KEY \`uniq_part_estilo\` (\`participante_id\`, \`estilo_id\`)
) ENGINE=InnoDB;
`;

  // Generate participant inserts
  const participantInserts = swimmers.map((s, idx) => {
    const pId = idx + 1;
    return `INSERT INTO \`participantes\` (\`id\`, \`codigo\`, \`nombre\`, \`apellidos\`, \`edad\`, \`sexo\`, \`tipo\`, \`notas\`) VALUES (${pId}, '${s.id}', '${s.firstName.replace(/'/g, "''")}', '${s.lastName.replace(/'/g, "''")}', ${s.age}, '${s.gender}', '${s.type}', '${(s.notes || '').replace(/'/g, "''")}');`;
  }).join('\n');

  // Generate entry time inserts
  const timeInserts: string[] = [];
  swimmers.forEach((s, idx) => {
    const pId = idx + 1;
    s.styles.forEach((st) => {
      // Calculate ms
      const parts = st.entryTime.split(':');
      const mm = parseInt(parts[0], 10) || 0;
      const ssParts = parts[1].split('.');
      const ss = parseInt(ssParts[0], 10) || 0;
      const cc = parseInt(ssParts[1], 10) || 0;
      const ms = mm * 60000 + ss * 1000 + cc * 10;
      timeInserts.push(`INSERT INTO \`tiempos_inscripcion\` (\`participante_id\`, \`estilo_id\`, \`tiempo\`, \`tiempo_ms\`) VALUES (${pId}, '${st.styleId}', '${st.entryTime}', ${ms});`);
    });
  });

  const sqlFooter = `
-- --------------------------------------------------------------------
-- 5. TABLA: configuracion (Día 1, Día 2, logos y secuencia intercalada)
-- --------------------------------------------------------------------
CREATE TABLE \`configuracion\` (
  \`clave\` VARCHAR(50) PRIMARY KEY,
  \`valor\` TEXT NOT NULL
) ENGINE=InnoDB;

INSERT INTO \`configuracion\` (\`clave\`, \`valor\`) VALUES
('nombre_competencia', 'Copa SwimControl Natación Máster y Juvenil 2026'),
('dia1_fecha', '2026-11-14'),
('dia1_nombre', 'Jornada 1 - Velocidad y Pruebas Especiales'),
('dia2_fecha', '2026-11-15'),
('dia2_nombre', 'Jornada 2 - Resistencia y Finales de Estilo'),
('usar_git_especial', '1'),
('carriles_total', '6'),
('logo_login', 'logos/logo_login.png'),
('logo_principal', 'logos/logo_principal.png');

-- --------------------------------------------------------------------
-- 6. TABLA: chequeo_alberca (Inspección técnica oficial)
-- --------------------------------------------------------------------
CREATE TABLE \`chequeo_alberca\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`categoria\` VARCHAR(100) NOT NULL,
  \`parametro\` VARCHAR(150) NOT NULL,
  \`estandar_requerido\` VARCHAR(150) NOT NULL,
  \`valor_medido\` VARCHAR(150) NOT NULL,
  \`estado\` ENUM('conforme', 'observacion', 'no_conforme') NOT NULL DEFAULT 'conforme',
  \`observaciones\` TEXT NULL,
  \`fecha_inspeccion\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- --------------------------------------------------------------------
-- 7. TABLA: inventario (Equipos, cronos, medallas, químicos)
-- --------------------------------------------------------------------
CREATE TABLE \`inventario\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`codigo\` VARCHAR(50) NOT NULL UNIQUE,
  \`nombre\` VARCHAR(150) NOT NULL,
  \`categoria\` VARCHAR(100) NOT NULL,
  \`stock\` INT NOT NULL DEFAULT 0,
  \`stock_minimo\` INT NOT NULL DEFAULT 5,
  \`unidad\` VARCHAR(30) NOT NULL,
  \`precio_unitario\` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  \`ubicacion\` VARCHAR(150) NOT NULL,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- --------------------------------------------------------------------
-- 8. TABLA: recepcion_acreditaciones (Check-in, entrega de kits y gafetes)
-- --------------------------------------------------------------------
CREATE TABLE \`recepcion_acreditaciones\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`participante_id\` INT NOT NULL,
  \`checked_in\` BOOLEAN NOT NULL DEFAULT FALSE,
  \`checked_in_at\` DATETIME NULL,
  \`kit_entregado\` BOOLEAN NOT NULL DEFAULT FALSE,
  \`kit_entregado_at\` DATETIME NULL,
  \`pago_estado\` ENUM('pagado', 'pendiente', 'exento_profesor') NOT NULL DEFAULT 'pendiente',
  \`pago_monto\` DECIMAL(10,2) NOT NULL DEFAULT 450.00,
  \`pago_metodo\` VARCHAR(50) NULL,
  \`pago_folio\` VARCHAR(50) NULL,
  \`responsiva_medica_firmada\` BOOLEAN NOT NULL DEFAULT FALSE,
  \`codigo_brazalete\` VARCHAR(50) NOT NULL,
  \`contacto_emergencia\` VARCHAR(150) NULL,
  \`telefono_emergencia\` VARCHAR(50) NULL,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (\`participante_id\`) REFERENCES \`participantes\`(\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------------------------
-- 9. TABLA: taquilla_boletos (Boletaje de gradas para público y familiares)
-- --------------------------------------------------------------------
CREATE TABLE \`taquilla_boletos\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`folio\` VARCHAR(50) NOT NULL UNIQUE,
  \`comprador\` VARCHAR(150) NOT NULL,
  \`tipo_boleto\` ENUM('dia1', 'dia2', 'pase_completo') NOT NULL,
  \`precio_unitario\` DECIMAL(10,2) NOT NULL,
  \`cantidad\` INT NOT NULL DEFAULT 1,
  \`total\` DECIMAL(10,2) NOT NULL,
  \`metodo_pago\` ENUM('efectivo', 'tarjeta', 'transferencia') NOT NULL DEFAULT 'efectivo',
  \`color_brazalete\` VARCHAR(80) NOT NULL,
  \`fecha_venta\` DATE NOT NULL,
  \`hora_venta\` TIME NOT NULL,
  \`notas\` VARCHAR(255) NULL
) ENGINE=InnoDB;

-- --------------------------------------------------------------------
-- 10. TABLA: mantenimiento_equipos (Bombas, caldera, filtros, carriles)
-- --------------------------------------------------------------------
CREATE TABLE \`mantenimiento_equipos\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`codigo\` VARCHAR(50) NOT NULL UNIQUE,
  \`nombre\` VARCHAR(150) NOT NULL,
  \`categoria\` VARCHAR(100) NOT NULL,
  \`marca_modelo\` VARCHAR(150) NOT NULL,
  \`ubicacion\` VARCHAR(150) NOT NULL,
  \`estado\` ENUM('optimo', 'en_servicio', 'atencion_requerida', 'fuera_de_servicio') NOT NULL DEFAULT 'optimo',
  \`metrica_operativa\` VARCHAR(150) NOT NULL,
  \`ultimo_mantenimiento\` VARCHAR(100) NOT NULL,
  \`proximo_mantenimiento\` VARCHAR(100) NOT NULL,
  \`horas_uso\` INT NOT NULL DEFAULT 0,
  \`notas\` TEXT NULL,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- --------------------------------------------------------------------
-- 11. TABLA: mantenimiento_ordenes (Bitácora de órdenes de trabajo)
-- --------------------------------------------------------------------
CREATE TABLE \`mantenimiento_ordenes\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`folio\` VARCHAR(50) NOT NULL UNIQUE,
  \`equipo_id\` INT NULL,
  \`equipo_nombre\` VARCHAR(150) NOT NULL,
  \`titulo\` VARCHAR(200) NOT NULL,
  \`tipo\` ENUM('preventivo', 'correctivo', 'urgente', 'rutinario') NOT NULL DEFAULT 'preventivo',
  \`prioridad\` ENUM('baja', 'media', 'alta', 'critica') NOT NULL DEFAULT 'media',
  \`tecnico\` VARCHAR(150) NOT NULL,
  \`fecha\` DATE NOT NULL,
  \`costo_estimado\` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  \`estado\` ENUM('pendiente', 'en_proceso', 'completado') NOT NULL DEFAULT 'pendiente',
  \`descripcion\` TEXT NOT NULL,
  \`notas_resolucion\` TEXT NULL,
  \`completado_at\` DATETIME NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (\`equipo_id\`) REFERENCES \`mantenimiento_equipos\`(\`id\`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ====================================================================
-- FIN DEL SCRIPT SQL SWIMCONTROL
-- ====================================================================
`;

  return `${sqlHeader}\n-- DATOS DE DEMOSTRACIÓN: 76 PARTICIPANTES\n${participantInserts}\n\n-- TIEMPOS DE INSCRIPCIÓN\n${timeInserts.join('\n')}\n${sqlFooter}`;
}
