import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';
import Application from './Application.js';

class AuditLog extends Model {
  declare public id: number;
  declare public applicationId: number;
  declare public fromStage: string | null;
  declare public toStage: string;
  declare public fromBucket: string | null;
  declare public toBucket: string;
  declare public reason: string;
  declare public timestamp: Date;
}

AuditLog.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    applicationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Application,
        key: 'id',
      },
    },
    fromStage: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    toStage: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    fromBucket: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    toBucket: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'audit_logs',
  }
);

Application.hasMany(AuditLog, { foreignKey: 'applicationId' });
AuditLog.belongsTo(Application, { foreignKey: 'applicationId' });

export default AuditLog;
