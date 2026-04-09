const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class Usuario extends Model {}

Usuario.init({
  id:             { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre:         { type: DataTypes.STRING(100), allowNull: false },
  apellido:       { type: DataTypes.STRING(100), allowNull: false, defaultValue: '' },
  email:          { type: DataTypes.STRING(191), allowNull: false, unique: true },
  password_hash:  { type: DataTypes.STRING(255), allowNull: true },
  rol:            { type: DataTypes.ENUM('admin','optometrista','mostrador','cliente'), defaultValue: 'cliente', allowNull: false },
  telefono:       { type: DataTypes.STRING(20),  allowNull: true },
  avatar:         { type: DataTypes.STRING(500), allowNull: true },
  proveedor_oauth:{ type: DataTypes.STRING(20),  allowNull: true },
  oauth_id:       { type: DataTypes.STRING(191), allowNull: true },
  token:          { type: DataTypes.STRING(191), allowNull: true },
  intentos_login: { type: DataTypes.INTEGER, defaultValue: 0 },
  bloqueado:      { type: DataTypes.BOOLEAN, defaultValue: false },
  activo:         { type: DataTypes.BOOLEAN, defaultValue: true }
}, {
  sequelize,
  modelName: 'Usuario',
  tableName:  'usuarios'
});

module.exports = Usuario;
