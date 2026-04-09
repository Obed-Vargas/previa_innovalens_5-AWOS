const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class Producto extends Model {}

Producto.init({
  id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre:       { type: DataTypes.STRING(200), allowNull: false },
  descripcion:  { type: DataTypes.TEXT, allowNull: true },
  precio:       { type: DataTypes.DECIMAL(10,2), allowNull: false, defaultValue: 0 },
  precio_costo: { type: DataTypes.DECIMAL(10,2), allowNull: true },
  stock:        { type: DataTypes.INTEGER, defaultValue: 0 },
  stock_minimo: { type: DataTypes.INTEGER, defaultValue: 5 },
  categoria:    { type: DataTypes.ENUM('armazones','lentes_contacto','solares','accesorios','soluciones','otros'), defaultValue: 'otros' },
  imagen_url:   { type: DataTypes.STRING(500), allowNull: true },
  activo:       { type: DataTypes.BOOLEAN, defaultValue: true },
  mostrador_id: { type: DataTypes.INTEGER, allowNull: true }
}, {
  sequelize,
  modelName: 'Producto',
  tableName:  'productos'
});

module.exports = Producto;
