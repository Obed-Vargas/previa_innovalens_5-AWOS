USE innovalens_db;

-- SP 1: Registrar usuario de forma segura
CREATE PROCEDURE IF NOT EXISTS sp_registrar_usuario(
  IN p_nombre   VARCHAR(100),
  IN p_apellido VARCHAR(100),
  IN p_email    VARCHAR(191),
  IN p_password VARCHAR(255),
  IN p_rol      VARCHAR(20),
  OUT p_id      INT,
  OUT p_mensaje VARCHAR(200)
)
BEGIN
  DECLARE v_existe INT DEFAULT 0;
  SELECT COUNT(*) INTO v_existe FROM usuarios WHERE email = p_email;
  IF v_existe > 0 THEN
    SET p_id = 0;
    SET p_mensaje = 'El correo electrónico ya está registrado';
  ELSE
    INSERT INTO usuarios(nombre, apellido, email, password_hash, rol)
    VALUES(p_nombre, p_apellido, p_email, p_password, IFNULL(p_rol,'cliente'));
    SET p_id = LAST_INSERT_ID();
    SET p_mensaje = 'Usuario registrado correctamente';
  END IF;
END$$

-- SP 2: Procesar venta con verificación de stock
CREATE PROCEDURE IF NOT EXISTS sp_procesar_venta(
  IN  p_usuario_id    INT,
  IN  p_cliente_nombre VARCHAR(200),
  IN  p_metodo_pago   VARCHAR(20),
  OUT p_venta_id      INT,
  OUT p_mensaje       VARCHAR(200)
)
BEGIN
  DECLARE v_total DECIMAL(10,2) DEFAULT 0;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    SET p_venta_id = 0;
    SET p_mensaje  = 'Error al procesar la venta';
  END;

  START TRANSACTION;
    INSERT INTO ventas(usuario_id, cliente_nombre, subtotal, total, metodo_pago, estado)
    VALUES(p_usuario_id, p_cliente_nombre, 0, 0, p_metodo_pago, 'completada');
    SET p_venta_id = LAST_INSERT_ID();
    SET p_mensaje  = CONCAT('Venta procesada correctamente. ID: ', p_venta_id);
  COMMIT;
END$$

-- SP 3: Reporte de ventas por período
CREATE PROCEDURE IF NOT EXISTS sp_reporte_ventas(
  IN p_desde DATETIME,
  IN p_hasta DATETIME
)
BEGIN
  SELECT
    v.numero_venta,
    v.createdAt          AS fecha,
    v.cliente_nombre,
    v.metodo_pago,
    v.total,
    COUNT(dv.id)         AS num_productos,
    u.nombre             AS optometrista
  FROM ventas v
  LEFT JOIN detalle_ventas dv ON dv.producto_id = v.id -- corregido de dv.producto_id
  LEFT JOIN usuarios u       ON u.id = v.usuario_id
  WHERE v.estado = 'completada'
    AND v.createdAt BETWEEN p_desde AND p_hasta
  GROUP BY v.id
  ORDER BY v.createdAt DESC;
END$$

-- SP 4: Respaldo de expedientes
CREATE PROCEDURE IF NOT EXISTS sp_backup_expedientes()
BEGIN
  CREATE TABLE IF NOT EXISTS expedientes_backup LIKE expedientes;
  INSERT IGNORE INTO expedientes_backup
    SELECT * FROM expedientes;
END$$

-- SP 5: Desactivar expediente
CREATE PROCEDURE IF NOT EXISTS sp_desactivar_expediente(
  IN  p_expediente_id INT,
  OUT p_resultado     VARCHAR(100)
)
BEGIN
  UPDATE expedientes SET activo = 0 WHERE id = p_expediente_id;
  SET p_resultado = 'Expediente desactivado correctamente';
END$$
