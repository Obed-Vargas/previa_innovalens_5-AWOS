const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class Carrito extends Model {}

Carrito.init({
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  session_id:  { type: DataTypes.STRING(191), allowNull: true },
  usuario_id:  { type: DataTypes.INTEGER, allowNull: true },
  producto_id: { type: DataTypes.INTEGER, allowNull: false },
  cantidad:    { type: DataTypes.INTEGER, defaultValue: 1, allowNull: false }
}, {
  sequelize,
  modelName: 'Carrito',
  tableName:  'carrito'
});

module.exports = Carrito;
