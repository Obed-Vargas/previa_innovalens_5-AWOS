-- ============================================================
-- INNOVALENS — Esquema de Base de Datos
-- Óptica Xicotepec de Mejía, Puebla
-- ============================================================

CREATE DATABASE IF NOT EXISTS innovalens_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE innovalens_db;

-- TABLA: usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  nombre          VARCHAR(100) NOT NULL,
  apellido        VARCHAR(100) NOT NULL DEFAULT '',
  email           VARCHAR(191) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) DEFAULT NULL,
  rol             ENUM('admin','optometrista','mostrador','cliente') NOT NULL DEFAULT 'cliente',
  telefono        VARCHAR(20)  DEFAULT NULL,
  avatar          VARCHAR(500) DEFAULT NULL,
  proveedor_oauth VARCHAR(20)  DEFAULT NULL,
  oauth_id        VARCHAR(191) DEFAULT NULL,
  token           VARCHAR(191) DEFAULT NULL,
  intentos_login  INT          NOT NULL DEFAULT 0,
  bloqueado       TINYINT(1)   NOT NULL DEFAULT 0,
  activo          TINYINT(1)   NOT NULL DEFAULT 1,
  createdAt       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email    (email),
  INDEX idx_rol      (rol),
  INDEX idx_activo   (activo)
) ENGINE=InnoDB;

-- TABLA: expedientes
CREATE TABLE IF NOT EXISTS expedientes (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  numero_expediente VARCHAR(30)  DEFAULT NULL UNIQUE,
  paciente_nombre   VARCHAR(100) NOT NULL,
  paciente_apellido VARCHAR(100) NOT NULL,
  fecha_nacimiento  DATE         DEFAULT NULL,
  sexo              ENUM('M','F','otro') DEFAULT NULL,
  telefono          VARCHAR(20)  DEFAULT NULL,
  email             VARCHAR(191) DEFAULT NULL,
  direccion         TEXT         DEFAULT NULL,
  ocupacion         VARCHAR(100) DEFAULT NULL,
  motivo_consulta   TEXT         DEFAULT NULL,
  diagnostico       TEXT         DEFAULT NULL,
  receta_od         JSON         DEFAULT NULL,
  receta_oi         JSON         DEFAULT NULL,
  tipo_lente        VARCHAR(100) DEFAULT NULL,
  proxima_cita      DATE         DEFAULT NULL,
  historial_notas   TEXT         DEFAULT NULL,
  optometrista_id   INT          DEFAULT NULL,
  activo            TINYINT(1)   NOT NULL DEFAULT 1,
  createdAt         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (optometrista_id) REFERENCES usuarios(id) ON DELETE SET NULL,
  INDEX idx_paciente (paciente_nombre, paciente_apellido),
  INDEX idx_activo   (activo)
) ENGINE=InnoDB;

-- TABLA: productos
CREATE TABLE IF NOT EXISTS productos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(200)  NOT NULL,
  descripcion   TEXT          DEFAULT NULL,
  precio        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  precio_costo  DECIMAL(10,2) DEFAULT NULL,
  stock         INT           NOT NULL DEFAULT 0,
  stock_minimo  INT           NOT NULL DEFAULT 5,
  categoria     ENUM('armazones','lentes_contacto','solares','accesorios','soluciones','otros') NOT NULL DEFAULT 'otros',
  imagen_url    VARCHAR(500)  DEFAULT NULL,
  activo        TINYINT(1)    NOT NULL DEFAULT 1,
  mostrador_id  INT           DEFAULT NULL,
  createdAt     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (mostrador_id) REFERENCES usuarios(id) ON DELETE SET NULL,
  INDEX idx_categoria (categoria),
  INDEX idx_activo    (activo),
  INDEX idx_stock     (stock)
) ENGINE=InnoDB;

-- TABLA: ventas
CREATE TABLE IF NOT EXISTS ventas (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  numero_venta    VARCHAR(30)   DEFAULT NULL UNIQUE,
  usuario_id      INT           DEFAULT NULL,
  cliente_nombre  VARCHAR(200)  DEFAULT NULL,
  subtotal        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  descuento       DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total           DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  metodo_pago     ENUM('efectivo','tarjeta','transferencia') NOT NULL DEFAULT 'efectivo',
  estado          ENUM('pendiente','completada','cancelada') NOT NULL DEFAULT 'pendiente',
  notas           TEXT          DEFAULT NULL,
  createdAt       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
  INDEX idx_estado    (estado),
  INDEX idx_fecha     (createdAt)
) ENGINE=InnoDB;

-- TABLA: detalle_ventas
CREATE TABLE IF NOT EXISTS detalle_ventas (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  venta_id         INT           NOT NULL,
  producto_id      INT           NOT NULL,
  cantidad         INT           NOT NULL DEFAULT 1,
  precio_unitario  DECIMAL(10,2) NOT NULL,
  subtotal         DECIMAL(10,2) NOT NULL,
  createdAt        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (venta_id)    REFERENCES ventas(id)   ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- TABLA: carrito
CREATE TABLE IF NOT EXISTS carrito (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  session_id  VARCHAR(191) DEFAULT NULL,
  usuario_id  INT          DEFAULT NULL,
  producto_id INT          NOT NULL,
  cantidad    INT          NOT NULL DEFAULT 1,
  createdAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id)  REFERENCES usuarios(id)  ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
  INDEX idx_session (session_id),
  INDEX idx_usuario (usuario_id)
) ENGINE=InnoDB;
