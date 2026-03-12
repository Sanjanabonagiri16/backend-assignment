import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';
import Candidate from './Candidate.js';
import Role from './Role.js';

export enum ApplicationStage {
  INTAKE = 'Intake',
  AI_SCREEN = 'AI Screen',
  DECISION_BUCKET = 'Decision Bucket',
}

export enum ApplicationBucket {
  ADVANCE = 'Advance',
  HOLD = 'Hold',
  REJECT = 'Reject',
  PENDING = 'Pending',
}

class Application extends Model {
  declare public id: number;
  declare public candidatePhone: string;
  declare public roleId: string;
  declare public currentStage: ApplicationStage;
  declare public currentBucket: ApplicationBucket;
  declare public score: number | null;
  declare public reasoning: string | null;
  declare public pitch: string;

  // Associations
  declare public Candidate?: Candidate;
  declare public Role?: Role;
}

Application.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    candidatePhone: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: Candidate,
        key: 'phone',
      },
    },
    roleId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: Role,
        key: 'id',
      },
    },
    currentStage: {
      type: DataTypes.ENUM(...Object.values(ApplicationStage)),
      allowNull: false,
      defaultValue: ApplicationStage.INTAKE,
    },
    currentBucket: {
      type: DataTypes.ENUM(...Object.values(ApplicationBucket)),
      allowNull: false,
      defaultValue: ApplicationBucket.PENDING,
    },
    score: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    reasoning: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    pitch: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'applications',
  }
);

Candidate.hasMany(Application, { foreignKey: 'candidatePhone', sourceKey: 'phone' });
Application.belongsTo(Candidate, { foreignKey: 'candidatePhone', targetKey: 'phone' });

Role.hasMany(Application, { foreignKey: 'roleId' });
Application.belongsTo(Role, { foreignKey: 'roleId' });

export default Application;
