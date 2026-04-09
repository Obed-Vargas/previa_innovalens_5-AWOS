USE innovalens_db;

-- Usuarios Iniciales
INSERT IGNORE INTO usuarios (nombre, apellido, email, password_hash, rol) VALUES
('Admin', 'Innovalens', 'admin@innovalens.com',
 '$2a$12$LnMuHpvVzlyqQviFBpEQzuEjNvO6BQ6Uv8A1TuajCfGFmxgGbRSIm', 'admin'),
('Ana', 'Martinez', 'optometrista@innovalens.com',
 '$2a$12$LnMuHpvVzlyqQviFBpEQzuEjNvO6BQ6Uv8A1TuajCfGFmxgGbRSIm', 'optometrista'),
('Carlos', 'Lopez', 'mostrador@innovalens.com',
 '$2a$12$LnMuHpvVzlyqQviFBpEQzuEjNvO6BQ6Uv8A1TuajCfGFmxgGbRSIm', 'mostrador');

-- Productos de ejemplo
INSERT IGNORE INTO productos (nombre, descripcion, precio, precio_costo, stock, stock_minimo, categoria) VALUES
('Armazon Acetato Classic', 'Armazon de acetato con diseno clasico', 380.00, 180.00, 25, 5, 'armazones'),
('Armazon Metal Delgado', 'Armazon de metal ultradelgado', 450.00, 210.00, 18, 5, 'armazones'),
('Lentes de Contacto Mensuales', 'Caja x6 lentes mensuales', 520.00, 280.00, 40, 10, 'lentes_contacto'),
('Lentes de Contacto Diarios', 'Caja x30 lentes diarios', 680.00, 350.00, 30, 8, 'lentes_contacto'),
('Lentes Solares UV400', 'Proteccion UV400, polarizados', 650.00, 320.00, 15, 5, 'solares'),
('Estuche Rigido', 'Estuche protector rigido', 85.00, 35.00, 50, 10, 'accesorios'),
('Panos Microfibra', 'Limpieza sin rayaduras', 45.00, 15.00, 100, 20, 'accesorios'),
('Solucion 360ml', 'Solucion limpieza lentes contacto', 145.00, 70.00, 35, 10, 'soluciones');
