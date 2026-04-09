USE innovalens_db;

-- TRIGGER 1: Generar numero de expediente unico
CREATE TRIGGER IF NOT EXISTS tr_generar_numero_expediente
BEFORE INSERT ON expedientes
FOR EACH ROW
BEGIN
  DECLARE v_count INT;
  DECLARE v_folio VARCHAR(30);
  SELECT COUNT(*) + 1 INTO v_count FROM expedientes;
  SET v_folio = CONCAT('EXP-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', LPAD(v_count, 3, '0'));
  IF NEW.numero_expediente IS NULL THEN
    SET NEW.numero_expediente = v_folio;
  END IF;
END$$

-- TRIGGER 2: Reducir stock al registrar detalle de venta
CREATE TRIGGER IF NOT EXISTS tr_reducir_stock_venta
AFTER INSERT ON detalle_ventas
FOR EACH ROW
BEGIN
  UPDATE productos
    SET stock = stock - NEW.cantidad
  WHERE id = NEW.producto_id;
END$$

-- TRIGGER 3: Bloquear cuenta tras 5 intentos fallidos
CREATE TRIGGER IF NOT EXISTS tr_bloquear_cuenta_intentos
BEFORE UPDATE ON usuarios
FOR EACH ROW
BEGIN
  IF NEW.intentos_login >= 5 AND OLD.intentos_login < 5 THEN
    SET NEW.bloqueado = 1;
  END IF;
END$$

-- TRIGGER 4: Generar numero de venta unico
CREATE TRIGGER IF NOT EXISTS tr_generar_numero_venta
BEFORE INSERT ON ventas
FOR EACH ROW
BEGIN
  DECLARE v_count INT;
  SELECT COUNT(*) + 1 INTO v_count FROM ventas;
  IF NEW.numero_venta IS NULL THEN
    SET NEW.numero_venta = CONCAT('VTA-', DATE_FORMAT(NOW(), '%Y%m'), '-', LPAD(v_count, 4, '0'));
  END IF;
END$$

-- TRIGGER 5: Restituir stock al cancelar venta
CREATE TRIGGER IF NOT EXISTS tr_restituir_stock_cancelacion
AFTER UPDATE ON ventas
FOR EACH ROW
BEGIN
  IF NEW.estado = 'cancelada' AND OLD.estado != 'cancelada' THEN
    UPDATE productos p
    JOIN detalle_ventas dv ON dv.producto_id = p.id
    SET p.stock = p.stock + dv.cantidad
    WHERE dv.venta_id = NEW.id;
  END IF;
END$$
