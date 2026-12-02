-- Esquema y catálogos iniciales de PoliDoc para MySQL 8.0+
-- Puedes ejecutar este script directamente en tu base de datos en la nube (Aiven, TiDB Cloud, Railway, etc.)

CREATE TABLE IF NOT EXISTS `estatus` (
  `id` tinyint NOT NULL,
  `nombre` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `orden` tinyint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `documentos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `costo` decimal(8,2) NOT NULL DEFAULT '0.00',
  `dias_estimados` tinyint NOT NULL,
  `formato` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `vigencia_dias` smallint DEFAULT NULL,
  `icono` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `disponible` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`),
  CONSTRAINT `chk_documentos_costo` CHECK ((`costo` >= 0)),
  CONSTRAINT `chk_documentos_dias` CHECK ((`dias_estimados` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `estudiantes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `matricula` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre_completo` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `carrera` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cuatrimestre` tinyint NOT NULL,
  `correo_institucional` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contrasena` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_registro` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `matricula` (`matricula`),
  UNIQUE KEY `correo_institucional` (`correo_institucional`),
  CONSTRAINT `chk_estudiantes_cuatrimestre` CHECK ((`cuatrimestre` between 1 and 15))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `administradores` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre_completo` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo_institucional` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cargo` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contrasena` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_registro` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `correo_institucional` (`correo_institucional`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `solicitudes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `folio` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estudiante_id` int NOT NULL,
  `documento_id` int NOT NULL,
  `copias` tinyint NOT NULL DEFAULT '1',
  `costo_documento` decimal(8,2) NOT NULL,
  `importe_total` decimal(8,2) NOT NULL,
  `estatus_id` tinyint NOT NULL DEFAULT '1',
  `administrador_id` int DEFAULT NULL,
  `ventanilla` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `archivo_pdf` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_solicitud` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `folio` (`folio`),
  KEY `fk_solicitudes_documento` (`documento_id`),
  KEY `fk_solicitudes_administrador` (`administrador_id`),
  KEY `idx_solicitudes_estudiante` (`estudiante_id`),
  KEY `idx_solicitudes_estatus` (`estatus_id`),
  CONSTRAINT `fk_solicitudes_administrador` FOREIGN KEY (`administrador_id`) REFERENCES `administradores` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_solicitudes_documento` FOREIGN KEY (`documento_id`) REFERENCES `documentos` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_solicitudes_estatus` FOREIGN KEY (`estatus_id`) REFERENCES `estatus` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_solicitudes_estudiante` FOREIGN KEY (`estudiante_id`) REFERENCES `estudiantes` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `chk_solicitudes_copias` CHECK ((`copias` >= 1)),
  CONSTRAINT `chk_solicitudes_importe` CHECK ((`importe_total` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `fichas_pago` (
  `id` int NOT NULL AUTO_INCREMENT,
  `solicitud_id` int NOT NULL,
  `referencia` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `monto` decimal(8,2) NOT NULL,
  `fecha_limite` date NOT NULL,
  `pago_validado` tinyint(1) NOT NULL DEFAULT '0',
  `validado_por` int DEFAULT NULL,
  `fecha_validacion` timestamp NULL DEFAULT NULL,
  `fecha_generacion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `solicitud_id` (`solicitud_id`),
  UNIQUE KEY `referencia` (`referencia`),
  KEY `fk_fichas_validador` (`validado_por`),
  CONSTRAINT `fk_fichas_solicitud` FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_fichas_validador` FOREIGN KEY (`validado_por`) REFERENCES `administradores` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_fichas_monto` CHECK ((`monto` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `seguimiento` (
  `id` int NOT NULL AUTO_INCREMENT,
  `solicitud_id` int NOT NULL,
  `estatus_id` tinyint NOT NULL,
  `administrador_id` int DEFAULT NULL,
  `leido` tinyint(1) NOT NULL DEFAULT '0',
  `fecha_cambio` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_seguimiento_estatus` (`estatus_id`),
  KEY `fk_seguimiento_administrador` (`administrador_id`),
  KEY `idx_seguimiento_solicitud` (`solicitud_id`),
  CONSTRAINT `fk_seguimiento_administrador` FOREIGN KEY (`administrador_id`) REFERENCES `administradores` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_seguimiento_estatus` FOREIGN KEY (`estatus_id`) REFERENCES `estatus` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_seguimiento_solicitud` FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `estatus` (`id`, `nombre`, `orden`) VALUES
  (1, 'Solicitud enviada', 1),
  (2, 'Ficha generada', 2),
  (3, 'Pago en banco', 3),
  (4, 'Pago validado', 4),
  (5, 'En preparación', 5),
  (6, 'Listo para recoger', 6),
  (7, 'Entregado', 7),
  (8, 'Cancelada', 8),
  (9, 'Pago rechazado', 9);

INSERT IGNORE INTO `documentos` (`id`, `nombre`, `descripcion`, `costo`, `dias_estimados`, `formato`, `vigencia_dias`, `icono`, `disponible`) VALUES
  (1, 'Kardex', 'Historial académico oficial con calificaciones por materia y período.', 80.00, 3, 'Impreso + digital', 90, 'chart', 1),
  (2, 'Constancia de Estudios', 'Documento que acredita tu condición de estudiante activo en la institución.', 50.00, 2, 'Impreso + digital', 90, 'check-circle', 1),
  (3, 'Historial Académico', 'Registro completo de materias aprobadas, reprobadas y en curso.', 100.00, 5, 'Impreso + digital', 90, 'list', 1),
  (4, 'Baja Temporal', 'Solicitud formal de baja temporal por un período académico.', 0.00, 3, 'Impreso + digital', NULL, 'pause', 1),
  (5, 'Certificado de No Adeudo', 'Constancia de que no tienes adeudos bibliográficos ni financieros.', 30.00, 1, 'Impreso + digital', 90, 'shield', 1);
